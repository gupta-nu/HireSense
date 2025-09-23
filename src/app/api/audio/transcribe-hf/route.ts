import { NextRequest, NextResponse } from 'next/server';

// Hugging Face Inference API - Free tier available
export async function POST(request: NextRequest) {
  console.log('Hugging Face transcription endpoint called');
  
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    
    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    console.log('Processing audio file:', {
      name: audioFile.name,
      type: audioFile.type,
      size: audioFile.size
    });

    // Convert file to buffer
    const buffer = await audioFile.arrayBuffer();

    const HF_API_KEY = process.env.HUGGING_FACE_API_KEY;
    if (!HF_API_KEY) {
      return NextResponse.json({
        error: 'Hugging Face API key not configured',
        note: 'Add HUGGING_FACE_API_KEY to your .env.local file'
      }, { status: 500 });
    }

    try {
      // Use Hugging Face Whisper model
      const response = await fetch(
        'https://api-inference.huggingface.co/models/openai/whisper-large-v3',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${HF_API_KEY}`,
            'Content-Type': 'audio/wav',
          },
          body: buffer,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Hugging Face API error:', errorText);
        
        return NextResponse.json({
          error: 'Hugging Face transcription failed',
          details: errorText,
          provider: 'huggingface'
        }, { status: response.status });
      }

      const result = await response.json();
      const transcription = result.text || result;

      console.log('Hugging Face transcription successful:', transcription?.substring(0, 100) + '...');

      return NextResponse.json({
        success: true,
        transcription: transcription,
        provider: 'huggingface-whisper',
        model: 'openai/whisper-large-v3'
      });

    } catch (transcriptionError: unknown) {
      const error = transcriptionError as { message?: string };
      console.error('Hugging Face transcription error:', transcriptionError);
      
      return NextResponse.json({
        error: 'Transcription failed. Please try again.',
        details: error.message || 'Unknown error',
        provider: 'huggingface'
      }, { status: 500 });
    }

  } catch (error: unknown) {
    const err = error as { message?: string };
    console.error('Request processing error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process request',
        details: err.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}
