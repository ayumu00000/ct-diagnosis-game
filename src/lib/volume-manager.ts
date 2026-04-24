// Volume Manager: loads all DICOM slices and reconstructs sagittal/coronal views
// Axial = top-down cross-section (default CT view)
// Sagittal = side view (left-right split)
// Coronal = front view (front-back split)

import { initCornerstone, getCornerstone } from './cornerstone-init';

export type ViewPlane = 'axial' | 'sagittal' | 'coronal';

export interface VolumeData {
    pixelData: Int16Array[];   // Array of pixel data per slice
    rows: number;              // Height of each axial slice
    columns: number;           // Width of each axial slice
    sliceCount: number;        // Number of axial slices
    slope: number;
    intercept: number;
    pixelSpacingX: number;     // Column pixel spacing (mm)
    pixelSpacingY: number;     // Row pixel spacing (mm)
    sliceSpacing: number;      // Distance between slices (mm)
}

// Cache volumes by folder path
const volumeCache: Map<string, VolumeData> = new Map();
const loadingPromises: Map<string, Promise<VolumeData>> = new Map();

/**
 * Load all slices for a DICOM folder and build a 3D volume
 */
export async function loadVolume(dicomFolder: string, sliceCount: number): Promise<VolumeData> {
    // Return cached volume if available
    const cached = volumeCache.get(dicomFolder);
    if (cached) return cached;

    // If already loading, wait for it
    const existing = loadingPromises.get(dicomFolder);
    if (existing) return existing;

    const promise = (async () => {
        await initCornerstone();
        const cs = getCornerstone();

        const pixelData: Int16Array[] = [];
        let rows = 0;
        let columns = 0;
        let slope = 1;
        let intercept = 0;
        let pixelSpacingX = 1;
        let pixelSpacingY = 1;
        let sliceSpacing = 1;

        // We'll try to read slice spacing from DICOM tags
        let firstImagePositionZ: number | null = null;
        let secondImagePositionZ: number | null = null;

        // Load all slices
        for (let i = 1; i <= sliceCount; i++) {
            const imageId = `wadouri:${window.location.origin}${dicomFolder}/IMG${i}`;
            const image = await cs.loadImage(imageId);

            if (i === 1) {
                rows = image.rows;
                columns = image.columns;
                slope = image.slope || 1;
                intercept = image.intercept || 0;
                pixelSpacingY = image.rowPixelSpacing || 1;
                pixelSpacingX = image.columnPixelSpacing || 1;
            }

            // Try to get Image Position Patient Z from the WADO data set
            try {
                const dataSet = (image as any).data;
                if (dataSet) {
                    // DICOM tag (0020,0032) = Image Position Patient
                    const ipp = dataSet.string('x00200032');
                    if (ipp) {
                        const parts = ipp.split('\\');
                        if (parts.length >= 3) {
                            const z = parseFloat(parts[2]);
                            if (i === 1) firstImagePositionZ = z;
                            if (i === 2) secondImagePositionZ = z;
                        }
                    }

                    // Also try Slice Thickness (0018,0050) as fallback
                    if (i === 1 && sliceSpacing <= 0) {
                        const st = dataSet.string('x00180050');
                        if (st) sliceSpacing = parseFloat(st);
                    }
                }
            } catch (e) {
                // dataSet not available
            }

            const rawPixelData = image.getPixelData();
            pixelData.push(new Int16Array(rawPixelData));
        }

        // Calculate slice spacing from Image Position Patient
        if (firstImagePositionZ !== null && secondImagePositionZ !== null) {
            const calculated = Math.abs(secondImagePositionZ - firstImagePositionZ);
            if (calculated > 0) sliceSpacing = calculated;
        }

        // Fallback
        if (sliceSpacing <= 0 || isNaN(sliceSpacing)) {
            sliceSpacing = 1;
        }

        console.log(`Volume loaded: ${columns}x${rows}x${sliceCount}, pixelSpacing: ${pixelSpacingX}x${pixelSpacingY}mm, sliceSpacing: ${sliceSpacing}mm`);

        const volume: VolumeData = {
            pixelData,
            rows,
            columns,
            sliceCount,
            slope,
            intercept,
            pixelSpacingX,
            pixelSpacingY,
            sliceSpacing,
        };

        volumeCache.set(dicomFolder, volume);
        loadingPromises.delete(dicomFolder);
        return volume;
    })();

    loadingPromises.set(dicomFolder, promise);
    return promise;
}

/**
 * Get the maximum number of slices for a given view plane
 */
export function getMaxSlice(volume: VolumeData, plane: ViewPlane): number {
    switch (plane) {
        case 'axial': return volume.sliceCount;
        case 'sagittal': return volume.columns;
        case 'coronal': return volume.rows;
    }
}

/**
 * Get the physical aspect ratio for a given view plane
 */
export function getDisplayAspect(volume: VolumeData, plane: ViewPlane): { widthRatio: number; heightRatio: number } {
    switch (plane) {
        case 'axial':
            return {
                widthRatio: volume.columns * volume.pixelSpacingX,
                heightRatio: volume.rows * volume.pixelSpacingY,
            };
        case 'sagittal':
            // After 90° CW rotation: width=rows, height=sliceCount
            return {
                widthRatio: volume.rows * volume.pixelSpacingY,
                heightRatio: volume.sliceCount * volume.sliceSpacing,
            };
        case 'coronal':
            return {
                widthRatio: volume.columns * volume.pixelSpacingX,
                heightRatio: volume.sliceCount * volume.sliceSpacing,
            };
    }
}

/**
 * Extract a 2D slice from the 3D volume for the given view plane
 */
export function extractSlice(
    volume: VolumeData,
    plane: ViewPlane,
    sliceIndex: number
): { pixels: Int16Array; width: number; height: number } {
    switch (plane) {
        case 'axial': {
            const idx = Math.max(0, Math.min(volume.sliceCount - 1, sliceIndex - 1));
            return {
                pixels: volume.pixelData[idx],
                width: volume.columns,
                height: volume.rows,
            };
        }
        case 'sagittal': {
            // Extract then rotate 90° CW so head is at top
            // Original: width=sliceCount(Z), height=rows(Y)
            // After 90° CW: newWidth=rows(Y), newHeight=sliceCount(Z)
            const x = Math.max(0, Math.min(volume.columns - 1, sliceIndex - 1));
            const newWidth = volume.rows;
            const newHeight = volume.sliceCount;
            const pixels = new Int16Array(newWidth * newHeight);

            for (let z = 0; z < volume.sliceCount; z++) {
                for (let y = 0; y < volume.rows; y++) {
                    // 90° CW + horizontal flip: newRow=z, newCol=y
                    pixels[z * newWidth + y] = volume.pixelData[z][y * volume.columns + x];
                }
            }
            return { pixels, width: newWidth, height: newHeight };
        }
        case 'coronal': {
            const y = Math.max(0, Math.min(volume.rows - 1, sliceIndex - 1));
            const width = volume.columns;
            const height = volume.sliceCount;
            const pixels = new Int16Array(width * height);

            for (let z = 0; z < volume.sliceCount; z++) {
                for (let x = 0; x < volume.columns; x++) {
                    pixels[z * width + x] = volume.pixelData[z][y * volume.columns + x];
                }
            }
            return { pixels, width, height };
        }
    }
}

/**
 * Apply window/level and render pixel data to a canvas
 * Scales the output to fit the container while maintaining correct physical aspect ratio
 */
export function renderToCanvas(
    canvas: HTMLCanvasElement,
    pixels: Int16Array,
    imgWidth: number,
    imgHeight: number,
    windowCenter: number,
    windowWidth: number,
    slope: number = 1,
    intercept: number = 0,
    displayWidthRatio?: number,
    displayHeightRatio?: number,
    containerW?: number,
    containerH?: number
): void {
    // Create offscreen canvas for raw pixel data
    const offscreen = document.createElement('canvas');
    offscreen.width = imgWidth;
    offscreen.height = imgHeight;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    const imageData = offCtx.createImageData(imgWidth, imgHeight);
    const data = imageData.data;

    const lower = windowCenter - windowWidth / 2;
    const upper = windowCenter + windowWidth / 2;

    for (let i = 0; i < pixels.length; i++) {
        const hu = pixels[i] * slope + intercept;

        let value: number;
        if (hu <= lower) {
            value = 0;
        } else if (hu >= upper) {
            value = 255;
        } else {
            value = ((hu - lower) / windowWidth) * 255;
        }

        const idx = i * 4;
        data[idx] = value;
        data[idx + 1] = value;
        data[idx + 2] = value;
        data[idx + 3] = 255;
    }
    offCtx.putImageData(imageData, 0, 0);

    // Calculate physical aspect ratio
    const physicalAspect = (displayWidthRatio && displayHeightRatio)
        ? displayWidthRatio / displayHeightRatio
        : imgWidth / imgHeight;

    // Fit to container while preserving aspect ratio
    const maxW = containerW || 512;
    const maxH = containerH || 512;

    let displayW: number;
    let displayH: number;

    if (maxW / maxH > physicalAspect) {
        displayH = maxH;
        displayW = Math.round(maxH * physicalAspect);
    } else {
        displayW = maxW;
        displayH = Math.round(maxW / physicalAspect);
    }

    canvas.width = displayW;
    canvas.height = displayH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(offscreen, 0, 0, displayW, displayH);
}
