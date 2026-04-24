// Type declarations for Cornerstone.js libraries
// These libraries don't have official TypeScript definitions

declare module 'cornerstone-core' {
    interface Viewport {
        voi: {
            windowCenter: number;
            windowWidth: number;
        };
        scale?: number;
        translation?: { x: number; y: number };
        invert?: boolean;
        pixelReplication?: boolean;
        rotation?: number;
        hflip?: boolean;
        vflip?: boolean;
    }

    interface Image {
        imageId: string;
        minPixelValue: number;
        maxPixelValue: number;
        slope: number;
        intercept: number;
        windowCenter: number;
        windowWidth: number;
        rows: number;
        columns: number;
        height: number;
        width: number;
        color: boolean;
        columnPixelSpacing: number;
        rowPixelSpacing: number;
        sizeInBytes: number;
        getPixelData: () => Int16Array | Uint16Array | Uint8Array;
    }

    function enable(element: HTMLDivElement): void;
    function disable(element: HTMLDivElement): void;
    function loadImage(imageId: string): Promise<Image>;
    function displayImage(element: HTMLDivElement, image: Image, viewport?: Viewport): void;
    function getViewport(element: HTMLDivElement): Viewport | undefined;
    function setViewport(element: HTMLDivElement, viewport: Viewport): void;
    function getDefaultViewportForImage(element: HTMLDivElement, image: Image): Viewport;
    function reset(element: HTMLDivElement): void;
    function resize(element: HTMLDivElement, fitToWindow?: boolean): void;

    export {
        enable,
        disable,
        loadImage,
        displayImage,
        getViewport,
        setViewport,
        getDefaultViewportForImage,
        reset,
        resize,
        Viewport,
        Image,
    };
}

declare module 'cornerstone-wado-image-loader' {
    interface External {
        cornerstone: typeof import('cornerstone-core');
        dicomParser: typeof import('dicom-parser');
    }

    interface WebWorkerConfig {
        maxWebWorkers: number;
        startWebWorkersOnDemand: boolean;
        taskConfiguration: {
            decodeTask: {
                initializeCodecsOnStartup: boolean;
                usePDFJS: boolean;
            };
        };
    }

    interface WebWorkerManager {
        initialize(config: WebWorkerConfig): void;
    }

    export const external: External;
    export const webWorkerManager: WebWorkerManager;
}

declare module 'dicom-parser' {
    export function parseDicom(byteArray: Uint8Array): DataSet;

    interface DataSet {
        string(tag: string): string | undefined;
        uint16(tag: string): number | undefined;
        int16(tag: string): number | undefined;
    }
}
