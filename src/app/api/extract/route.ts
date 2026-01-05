import { NextRequest, NextResponse } from 'next/server';
import { extractFromText, extractFromImage, countWords } from '@/lib/gemini';
import mammoth from 'mammoth';

export const maxDuration = 60; // Allow up to 60 seconds for processing

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const fileName = file.name;
    const fileType = file.type;
    let textContent = '';

    // Process based on file type
    if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // DOCX file
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      textContent = result.value;
    } else if (fileType === 'application/pdf') {
      // PDF file - we'll use Gemini's vision capabilities
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      
      // For PDFs, we use the image extraction which can handle documents
      const extraction = await extractFromImage(base64, 'application/pdf', fileName);
      return NextResponse.json(extraction);
    } else if (fileType.startsWith('image/')) {
      // Image file (JPG, PNG)
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      
      const extraction = await extractFromImage(base64, fileType, fileName);
      return NextResponse.json(extraction);
    } else if (fileType === 'text/plain') {
      // Plain text file
      textContent = await file.text();
    } else {
      return NextResponse.json(
        { error: `Unsupported file type: ${fileType}` },
        { status: 400 }
      );
    }

    if (!textContent || textContent.trim().length === 0) {
      return NextResponse.json(
        { error: 'Could not extract text from the document' },
        { status: 400 }
      );
    }

    // Count words before extraction
    const wordCount = countWords(textContent);

    // Extract using Gemini
    const extraction = await extractFromText(textContent, fileName);
    
    // Add word count to the extraction
    extraction.work.word_count = wordCount;

    return NextResponse.json(extraction);
  } catch (error) {
    console.error('Extraction error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to process document' },
      { status: 500 }
    );
  }
}
