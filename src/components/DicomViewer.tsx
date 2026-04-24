'use client';

import React, { useEffect, useRef, useState } from 'react';
import { initCornerstone, getCornerstone } from '@/lib/cornerstone-init';
import { loadVolume, extractSlice, renderToCanvas, getMaxSlice, getDisplayAspect, ViewPlane, VolumeData } from '@/lib/volume-manager';
import { useDicomInteraction } from '@/hooks/useDicomInteraction';

interface DicomViewerProps {
    dicomFolder: string;
    sliceCount: number;
    keySlice?: number;
    windowCenter: number;
    windowWidth: number;
    viewPlane: ViewPlane;
    /** Optional: shared volume data to avoid reloading */
    volume?: VolumeData | null;
    /** Callback when volume is loaded (for sharing with sibling viewers) */
    onVolumeLoaded?: (volume: VolumeData) => void;
    /** Callback for WL/WW changes via right-click drag */
    onWindowChange?: (wl: number, ww: number) => void;
    /** Current zoom level */
    zoom?: number;
    /** Callback for zoom changes via left-click drag */
    onZoomChange?: (zoom: number) => void;
    /** Current pan offset */
    panX?: number;
    panY?: number;
    /** Callback for pan changes via middle-click drag */
    onPanChange?: (x: number, y: number) => void;
    /** Label color for the plane indicator */
    labelColor?: string;
    /** Compact mode: less padding, smaller overlays */
    compact?: boolean;
}

export default function DicomViewer({
    dicomFolder,
    sliceCount,
    keySlice,
    windowCenter,
    windowWidth,
    viewPlane,
    volume: sharedVolume,
    onVolumeLoaded,
    onWindowChange,
    zoom = 1,
    onZoomChange,
    panX = 0,
    panY = 0,
    onPanChange,
    labelColor = '#22d3ee',
    compact = false,
}: DicomViewerProps) {
    const cornerstoneRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const [currentSlice, setCurrentSlice] = useState(keySlice || Math.floor(sliceCount / 2));
    const [isLoading, setIsLoading] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [cornerstoneReady, setCornerstoneReady] = useState(false);
    const [volumeReady, setVolumeReady] = useState(false);
    const volumeRef = useRef<VolumeData | null>(null);
    const [maxSlice, setMaxSlice] = useState(sliceCount);

    // Mouse interactions (wheel, right-click drag, left-click drag, middle-click drag)
    useDicomInteraction({
        containerRef,
        maxSlice,
        setCurrentSlice,
        windowCenter,
        windowWidth,
        onWindowChange,
        zoom,
        onZoomChange,
        panX,
        panY,
        onPanChange,
    });

    // Use shared volume if provided
    useEffect(() => {
        if (sharedVolume) {
            volumeRef.current = sharedVolume;
            setVolumeReady(true);
            const max = getMaxSlice(sharedVolume, viewPlane);
            setMaxSlice(max);
            if (viewPlane !== 'axial') {
                setCurrentSlice(prev => Math.min(prev, max) || Math.floor(max / 2));
            }
        }
    }, [sharedVolume, viewPlane]);

    // Initialize cornerstone (async)
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                await initCornerstone();
                if (cancelled) return;

                const element = cornerstoneRef.current;
                if (element) {
                    const cs = getCornerstone();
                    cs.enable(element);
                    setCornerstoneReady(true);
                }
            } catch (err) {
                console.error('Failed to initialize Cornerstone:', err);
                if (!cancelled) setError('初期化失敗');
            }
        })();

        return () => {
            cancelled = true;
            const element = cornerstoneRef.current;
            if (element) {
                try { getCornerstone().disable(element); } catch (e) { /* ignore */ }
            }
        };
    }, []);

    // Load volume for sagittal/coronal
    useEffect(() => {
        if (viewPlane === 'axial') {
            setMaxSlice(sliceCount);
            setCurrentSlice(prev => Math.min(prev, sliceCount));
            return;
        }

        if (sharedVolume) return;

        let cancelled = false;
        const load = async () => {
            setIsLoading(true);
            setLoadingProgress('ボリューム読み込み中...');
            try {
                await initCornerstone();
                const volume = await loadVolume(dicomFolder, sliceCount);
                if (cancelled) return;

                volumeRef.current = volume;
                setVolumeReady(true);
                const max = getMaxSlice(volume, viewPlane);
                setMaxSlice(max);
                setCurrentSlice(Math.floor(max / 2));
                setIsLoading(false);
                onVolumeLoaded?.(volume);
            } catch (err) {
                if (cancelled) return;
                console.error('Failed to load volume:', err);
                setError('ボリューム読み込み失敗');
                setIsLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [dicomFolder, sliceCount, viewPlane, sharedVolume]);

    // Render axial view
    useEffect(() => {
        if (viewPlane !== 'axial' || !cornerstoneReady) return;
        if (currentSlice > sliceCount) return;
        const element = cornerstoneRef.current;
        if (!element) return;

        const loadImage = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const cs = getCornerstone();
                const imageId = `wadouri:${window.location.origin}${dicomFolder}/IMG${currentSlice}`;
                const image = await cs.loadImage(imageId);
                const viewport = cs.getDefaultViewportForImage(element, image);
                viewport.voi.windowCenter = windowCenter;
                viewport.voi.windowWidth = windowWidth;
                cs.displayImage(element, image, viewport);
                setIsLoading(false);
            } catch (err) {
                console.error('Failed to load DICOM image:', err);
                setError('画像読み込み失敗');
                setIsLoading(false);
            }
        };
        loadImage();
    }, [currentSlice, cornerstoneReady, dicomFolder, viewPlane]);

    // Update WL/WW for axial
    useEffect(() => {
        if (viewPlane !== 'axial' || !cornerstoneReady || isLoading) return;
        const element = cornerstoneRef.current;
        if (!element) return;

        try {
            const cs = getCornerstone();
            const viewport = cs.getViewport(element);
            if (viewport) {
                viewport.voi.windowCenter = windowCenter;
                viewport.voi.windowWidth = windowWidth;
                cs.setViewport(element, viewport);
            }
        } catch (err) { /* ignore */ }
    }, [windowCenter, windowWidth, cornerstoneReady, isLoading, viewPlane]);

    // Render sagittal/coronal
    useEffect(() => {
        if (viewPlane === 'axial') return;
        if (!volumeReady || !volumeRef.current) return;
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const volume = volumeRef.current;
        const { pixels, width, height } = extractSlice(volume, viewPlane, currentSlice);
        const aspect = getDisplayAspect(volume, viewPlane);
        const containerW = container.clientWidth;
        const containerH = container.clientHeight;
        renderToCanvas(canvas, pixels, width, height, windowCenter, windowWidth, volume.slope, volume.intercept, aspect.widthRatio, aspect.heightRatio, containerW, containerH);
        setIsLoading(false);
    }, [currentSlice, viewPlane, volumeReady, windowCenter, windowWidth]);

    const planeLabels: Record<ViewPlane, string> = {
        axial: 'AXI',
        sagittal: 'SAG',
        coronal: 'COR'
    };

    return (
        <div ref={containerRef} className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center group">
            {/* Plane Label */}
            <div
                className="absolute top-2 left-2 z-10 text-base font-bold font-mono px-2.5 py-1 rounded pointer-events-none"
                style={{ color: labelColor, backgroundColor: 'rgba(0,0,0,0.6)', borderLeft: `3px solid ${labelColor}` }}
            >
                {planeLabels[viewPlane]}
            </div>

            {/* Slice Info */}
            <div className="absolute top-2 right-2 z-10 text-sm text-green-500 font-mono bg-black/50 px-2 py-1 rounded pointer-events-none">
                {currentSlice}/{maxSlice}
            </div>

            {/* Loading */}
            {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 pointer-events-none">
                    <div className="text-cyan-400 font-mono animate-pulse text-base">Loading...</div>
                    {loadingProgress && <div className="text-cyan-300/60 font-mono text-sm mt-1">{loadingProgress}</div>}
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20 pointer-events-none">
                    <div className="text-red-400 font-mono text-base">{error}</div>
                </div>
            )}

            {/* Cornerstone Viewport (Axial) */}
            <div
                ref={cornerstoneRef}
                className="absolute inset-2 bottom-4"
                style={{
                    display: viewPlane === 'axial' ? 'block' : 'none',
                    transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                    transformOrigin: 'center center',
                }}
            />

            {/* Canvas Viewport (Sagittal/Coronal) */}
            <canvas
                ref={canvasRef}
                style={{
                    display: viewPlane !== 'axial' ? 'block' : 'none',
                    transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                    transformOrigin: 'center center',
                }}
            />

            {/* Bottom Slice Slider (on hover) */}
            <div className="absolute bottom-1 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <input
                    type="range"
                    min={1}
                    max={maxSlice}
                    value={currentSlice}
                    onChange={(e) => setCurrentSlice(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
            </div>
        </div>
    );
}
