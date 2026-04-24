import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Define the type to match our front-end Question type
export type Question = {
    id: string;
    dicomFolder: string;
    sliceCount: number;
    keySlice?: number;
    correctAnswers: string[];
    options: string[];
    explanation: string;
    hint: string;
};

const dataFilePath = path.join(process.cwd(), 'src', 'data', 'questions.json');

export async function GET() {
    try {
        if (!fs.existsSync(dataFilePath)) {
            // Return empty array if file doesn't exist
            return NextResponse.json([]);
        }
        
        const fileContent = fs.readFileSync(dataFilePath, 'utf-8');
        const questions: Question[] = JSON.parse(fileContent);
        
        return NextResponse.json(questions);
    } catch (error) {
        console.error('Failed to read questions:', error);
        return NextResponse.json({ error: 'Failed to read questions data' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const newQuestions: Question[] = await request.json();
        
        // Write the new data back to questions.json
        fs.writeFileSync(dataFilePath, JSON.stringify(newQuestions, null, 2), 'utf-8');
        
        return NextResponse.json({ success: true, message: 'Questions updated successfully' });
    } catch (error) {
        console.error('Failed to save questions:', error);
        return NextResponse.json({ error: 'Failed to save questions data' }, { status: 500 });
    }
}
