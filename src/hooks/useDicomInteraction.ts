'use client';

import { useEffect, useRef } from 'react';

interface UseDicomInteractionOptions {
    /** Ref to the container element */
    containerRef: React.RefObject<HTMLDivElement | null>;
    /** Maximum slice number */
    maxSlice: number;
    /** Set current slice */
    setCurrentSlice: React.Dispatch<React.SetStateAction<number>>;
    /** Current window center */
    windowCenter: number;
    /** Current window width */
    windowWidth: number;
    /** Callback for WL/WW changes */
    onWindowChange?: (wl: number, ww: number) => void;
    /** Current zoom level */
    zoom: number;
    /** Callback for zoom changes */
    onZoomChange?: (zoom: number) => void;
    /** Current pan offset */
    panX: number;
    panY: number;
    /** Callback for pan changes */
    onPanChange?: (x: number, y: number) => void;
}

/**
 * Custom hook for DICOM viewer mouse interactions:
 * - Mouse wheel → slice navigation
 * - Right-click drag → WL/WW adjustment
 * - Left-click drag → zoom
 * - Middle-click drag → pan
 */
export function useDicomInteraction({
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
}: UseDicomInteractionOptions) {

    // Mouse wheel (non-passive) for slice navigation
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handler = (e: WheelEvent) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 1 : -1;
            setCurrentSlice(prev => Math.max(1, Math.min(maxSlice, prev + delta)));
        };

        container.addEventListener('wheel', handler, { passive: false });
        return () => container.removeEventListener('wheel', handler);
    }, [maxSlice, containerRef, setCurrentSlice]);

    // Keep refs for WL/WW values so the effect doesn't re-register on every change
    const wlRef = useRef({ wl: windowCenter, ww: windowWidth });
    useEffect(() => { wlRef.current = { wl: windowCenter, ww: windowWidth }; }, [windowCenter, windowWidth]);

    const onWindowChangeRef = useRef(onWindowChange);
    useEffect(() => { onWindowChangeRef.current = onWindowChange; }, [onWindowChange]);

    // Right-click drag for WL/WW adjustment
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let dragging = false;
        let startX = 0;
        let startY = 0;
        let startWL = 0;
        let startWW = 0;

        const onMouseDown = (e: MouseEvent) => {
            if (e.button !== 2) return;
            dragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startWL = wlRef.current.wl;
            startWW = wlRef.current.ww;
            e.preventDefault();
        };

        const onMouseMove = (e: MouseEvent) => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            const newWW = Math.max(10, Math.min(3000, startWW + dx * 14));
            const newWL = Math.max(-1000, Math.min(1000, startWL + dy * 10));
            onWindowChangeRef.current?.(newWL, newWW);
        };

        const onMouseUp = () => { dragging = false; };
        const onContextMenu = (e: MouseEvent) => { e.preventDefault(); };

        container.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        container.addEventListener('contextmenu', onContextMenu);

        return () => {
            container.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
            container.removeEventListener('contextmenu', onContextMenu);
        };
    }, [containerRef]);

    // Keep refs for zoom values so the effect doesn't re-register on every change
    const zoomRef = useRef(zoom);
    useEffect(() => { zoomRef.current = zoom; }, [zoom]);

    const onZoomChangeRef = useRef(onZoomChange);
    useEffect(() => { onZoomChangeRef.current = onZoomChange; }, [onZoomChange]);

    // Left-click drag for zoom
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let dragging = false;
        let startY = 0;
        let startZoom = 0;

        const onMouseDown = (e: MouseEvent) => {
            if (e.button !== 0) return;
            // Skip zoom when clicking on slider inputs (e.g. slice slider)
            if ((e.target as HTMLElement).tagName === 'INPUT') return;
            dragging = true;
            startY = e.clientY;
            startZoom = zoomRef.current;
            e.preventDefault();
        };

        const onMouseMove = (e: MouseEvent) => {
            if (!dragging) return;
            const dy = startY - e.clientY;
            const newZoom = Math.max(0.3, Math.min(5, startZoom + dy * 0.015));
            onZoomChangeRef.current?.(newZoom);
        };

        const onMouseUp = () => { dragging = false; };

        container.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        return () => {
            container.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
    }, [containerRef]);

    // Keep refs for pan values so the effect doesn't re-register on every change
    const panRef = useRef({ x: panX, y: panY });
    useEffect(() => { panRef.current = { x: panX, y: panY }; }, [panX, panY]);

    const onPanChangeRef = useRef(onPanChange);
    useEffect(() => { onPanChangeRef.current = onPanChange; }, [onPanChange]);

    // Middle-click drag for pan
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let dragging = false;
        let startX = 0;
        let startY = 0;
        let startPanX = 0;
        let startPanY = 0;

        const onMouseDown = (e: MouseEvent) => {
            if (e.button !== 1) return; // middle-click only
            dragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startPanX = panRef.current.x;
            startPanY = panRef.current.y;
            e.preventDefault();
        };

        const onMouseMove = (e: MouseEvent) => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            onPanChangeRef.current?.(startPanX + dx, startPanY + dy);
        };

        const onMouseUp = () => { dragging = false; };

        container.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        return () => {
            container.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
    }, [containerRef]);
}
