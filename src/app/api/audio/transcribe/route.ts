import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client for Whisper
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(request: NextRequest) {
  try {
    // Check if OpenAI is available for Whisper
    if (!openai) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Audio transcription requires OpenAI API key for Whisper service',
          errorType: 'missing_whisper_api'
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { success: false, error: 'Audio file is required' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!audioFile.type.startsWith('audio/')) {
      return NextResponse.json(
        { success: false, error: 'File must be an audio file' },
        { status: 400 }
      );
    }

    // Validate file size (max 25MB for Whisper)
    const maxSize = 25 * 1024 * 1024; // 25MB
    if (audioFile.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'Audio file too large. Maximum size is 25MB.' },
        { status: 400 }
      );
    }

    console.log('Processing audio file:', {
      name: audioFile.name,
      type: audioFile.type,
      size: audioFile.size
    });

    try {
      // Use OpenAI Whisper for transcription
      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-1',
        language: 'en', // Optimize for English interviews
        response_format: 'text',
        temperature: 0.1 // Lower temperature for more consistent transcription
      });

      const transcript = transcription.trim();

      if (!transcript || transcript.length < 10) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Could not extract meaningful speech from audio. Please try recording again with clearer audio.' 
          },
          { status: 400 }
        );
      }

      console.log('Transcription successful:', { 
        transcriptLength: transcript.length,
        preview: transcript.substring(0, 100) + '...'
      });

      return NextResponse.json({
        success: true,
        transcript,
        duration: 0, // Would need additional processing to get duration
        wordCount: transcript.split(' ').length
      });

    } catch (whisperError: unknown) {
      console.error('Whisper transcription error:', whisperError);
      
      const error = whisperError as { code?: string; message?: string };
      
      if (error.code === 'insufficient_quota') {
        return NextResponse.json(
          { 
            success: false, 
            error: 'OpenAI quota exceeded for audio transcription. You can type your answer manually instead.',
            errorType: 'quota_exceeded',
            fallbackMessage: 'Audio transcription is temporarily unavailable due to API limits. Please type your response or try again later.'
          },
          { status: 429 }
        );
      }

      if (error.code === 'invalid_api_key') {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid OpenAI API key for Whisper service.',
            errorType: 'invalid_api_key'
          },
          { status: 401 }
        );
      }

      return NextResponse.json(
        { 
          success: false, 
          error: 'Audio transcription failed. Please type your answer manually instead.',
          details: error.message || 'Unknown error',
          errorType: 'transcription_failed'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Audio processing error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process audio file. Please try again.' 
      },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { success: false, error: 'Method not allowed' },
    { status: 405 }
  );
}
