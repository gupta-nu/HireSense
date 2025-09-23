import { NextRequest, NextResponse } from 'next/server';

// AssemblyAI - Good free tier for speech-to-text
export async function POST(request: NextRequest) {
  console.log('AssemblyAI transcription endpoint called');
  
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

    const ASSEMBLYAI_API_KEY = process.env.ASSEMBLYAI_API_KEY;
    if (!ASSEMBLYAI_API_KEY) {
      return NextResponse.json({
        error: 'AssemblyAI API key not configured',
        note: 'Add ASSEMBLYAI_API_KEY to your .env.local file'
      }, { status: 500 });
    }

    try {
      // Convert file to buffer
      const buffer = await audioFile.arrayBuffer();
      
      // Step 1: Upload audio file
      const uploadResponse = await fetch('https://api.assemblyai.com/v2/upload', {
        method: 'POST',
        headers: {
          'Authorization': ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/octet-stream',
        },
        body: buffer,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.statusText}`);
      }

      const { upload_url } = await uploadResponse.json();

      // Step 2: Request transcription
      const transcriptResponse = await fetch('https://api.assemblyai.com/v2/transcript', {
        method: 'POST',
        headers: {
          'Authorization': ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audio_url: upload_url,
          speech_model: 'best',
          language_code: 'en_us',
        }),
      });

      if (!transcriptResponse.ok) {
        throw new Error(`Transcription request failed: ${transcriptResponse.statusText}`);
      }

      const { id } = await transcriptResponse.json();

      // Step 3: Poll for completion
      let transcriptResult;
      let attempts = 0;
      const maxAttempts = 30; // 30 seconds max wait time

      do {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        
        const pollResponse = await fetch(`https://api.assemblyai.com/v2/transcript/${id}`, {
          headers: {
            'Authorization': ASSEMBLYAI_API_KEY,
          },
        });

        transcriptResult = await pollResponse.json();
        attempts++;
        
        if (transcriptResult.status === 'error') {
          throw new Error(`Transcription failed: ${transcriptResult.error}`);
        }
        
      } while (transcriptResult.status !== 'completed' && attempts < maxAttempts);

      if (transcriptResult.status !== 'completed') {
        throw new Error('Transcription timed out');
      }

      console.log('AssemblyAI transcription successful:', transcriptResult.text?.substring(0, 100) + '...');

      return NextResponse.json({
        success: true,
        transcription: transcriptResult.text,
        provider: 'assemblyai',
        confidence: transcriptResult.confidence,
        words: transcriptResult.words?.length || 0
      });

    } catch (transcriptionError: unknown) {
      const error = transcriptionError as { message?: string };
      console.error('AssemblyAI transcription error:', transcriptionError);
      
      return NextResponse.json({
        error: 'Transcription failed. Please try again.',
        details: error.message || 'Unknown error',
        provider: 'assemblyai'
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
