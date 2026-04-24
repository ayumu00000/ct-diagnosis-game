import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        
        // "folderId" is either provided (when editing) or generated (when creating new)
        let folderId = formData.get('folderId') as string;
        if (!folderId) {
            folderId = `dicom-${crypto.randomUUID()}`;
        }
        
        // Ensure the directory exists
        const uploadDir = path.join(process.cwd(), 'public', folderId);
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        // Get all files from formData
        const files = formData.getAll('files') as File[];
        
        if (files.length === 0) {
            return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
        }

        // Save each file
        for (const file of files) {
            const buffer = Buffer.from(await file.arrayBuffer());
            // Important: keeping the original file name
            // For directories uploaded from the browser, we should be careful about relative paths.
            // In FormData, file.name usually only contains the file's basename.
            const fileName = file.name;
            const filePath = path.join(uploadDir, fileName);
            fs.writeFileSync(filePath, buffer);
        }
        
        return NextResponse.json({ 
            success: true, 
            folderId: `/${folderId}`,
            sliceCount: files.length,
            message: `${files.length} files uploaded successfully` 
        });
    } catch (error) {
        console.error('Failed to upload files:', error);
        return NextResponse.json({ error: 'Failed to process upload' }, { status: 500 });
    }
}
