export type Question = {
    id: string;
    dicomFolder: string;      // Path to DICOM folder
    sliceCount: number;       // Total number of slices in the folder
    keySlice?: number;        // Slice number where the key finding is visible
    correctAnswers: string[]; // Changed from correctAnswer to an array
    options: string[];
    explanation: string;
    hint: string;
};
