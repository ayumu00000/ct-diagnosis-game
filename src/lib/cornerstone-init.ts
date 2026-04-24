// Cornerstone.js initialization with dynamic imports for SSR safety
// Only loads in browser environment to prevent "window is not defined" errors

let initialized = false;
let cornerstoneModule: typeof import('cornerstone-core') | null = null;

/**
 * Initialize Cornerstone libraries (dynamic import, browser only)
 */
export async function initCornerstone(): Promise<typeof import('cornerstone-core')> {
    if (initialized && cornerstoneModule) return cornerstoneModule;

    // Dynamic import - only runs in browser
    const cornerstone = (await import('cornerstone-core')).default;
    const cornerstoneWADOImageLoader = (await import('cornerstone-wado-image-loader')).default;
    const dicomParser = (await import('dicom-parser')).default;

    // Configure WADO Image Loader
    cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
    cornerstoneWADOImageLoader.external.dicomParser = dicomParser;

    // Configure web workers
    const config = {
        maxWebWorkers: navigator.hardwareConcurrency || 4,
        startWebWorkersOnDemand: true,
        taskConfiguration: {
            decodeTask: {
                initializeCodecsOnStartup: false,
                usePDFJS: false,
            },
        },
    };
    cornerstoneWADOImageLoader.webWorkerManager.initialize(config);

    cornerstoneModule = cornerstone;
    initialized = true;
    console.log('Cornerstone initialized successfully');
    return cornerstone;
}

/**
 * Get the already-initialized cornerstone module
 * Throws if not yet initialized
 */
export function getCornerstone(): typeof import('cornerstone-core') {
    if (!cornerstoneModule) {
        throw new Error('Cornerstone not initialized. Call initCornerstone() first.');
    }
    return cornerstoneModule;
}

/**
 * Window Level / Window Width presets for CT viewing
 */
export const windowLevelPresets = {
    Lung: { windowCenter: -600, windowWidth: 1500 },
    Mediastinal: { windowCenter: 40, windowWidth: 400 },
    Bone: { windowCenter: 300, windowWidth: 1500 },
    Brain: { windowCenter: 40, windowWidth: 80 },
    Liver: { windowCenter: 60, windowWidth: 150 },
} as const;
