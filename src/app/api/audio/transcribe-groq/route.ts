import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request: NextRequest) {
  console.log('Groq transcription endpoint called');
  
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

    // Validate file size (Groq limit is 25MB)
    if (audioFile.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Audio file too large. Maximum size is 25MB.' },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/m4a'];
    if (!validTypes.includes(audioFile.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${audioFile.type}. Supported types: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    try {
      // Use Groq Whisper for transcription
      const transcription = await groq.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-large-v3',
        language: 'en', // Optimize for English interviews
        response_format: 'json',
        temperature: 0.0, // More deterministic results
      });

      console.log('Groq transcription successful:', transcription.text?.substring(0, 100) + '...');

      return NextResponse.json({
        success: true,
        transcription: transcription.text,
        provider: 'groq-whisper',
        model: 'whisper-large-v3'
      });

    } catch (transcriptionError: unknown) {
      const error = transcriptionError as { status?: number; message?: string };
      console.error('Groq transcription error:', transcriptionError);
      
      // Handle specific Groq error cases
      if (error.status === 429) {
        return NextResponse.json({
          error: 'Rate limit exceeded. Please try again in a moment.',
          code: 'rate_limit_exceeded',
          provider: 'groq'
        }, { status: 429 });
      }

      if (error.status === 401) {
        return NextResponse.json({
          error: 'Invalid API key. Please check your Groq configuration.',
          code: 'invalid_api_key',
          provider: 'groq'
        }, { status: 401 });
      }

      return NextResponse.json({
        error: 'Transcription failed. Please try again.',
        details: error.message || 'Unknown error',
        provider: 'groq'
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
