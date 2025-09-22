# Phase 2 Development Guide: Audio Integration

This guide will walk you through implementing audio recording and transcription features for HireSense.

## Overview

Phase 2 adds voice recording capabilities, allowing users to speak their answers instead of typing them. We'll use:
- **MediaRecorder API** for audio recording in the browser
- **OpenAI Whisper API** for speech-to-text transcription
- **Enhanced UI** for recording controls

## Step 1: Create Audio Recording Hook

First, let's create a custom React hook for handling audio recording:

```typescript
// src/hooks/useAudioRecorder.ts
import { useState, useRef, useCallback } from 'react';

export interface UseAudioRecorderReturn {
  isRecording: boolean;
  audioBlob: Blob | null;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  clearRecording: () => void;
  recordingTime: number;
}

export const useAudioRecorder = (): UseAudioRecorderReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      });
      
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      const chunks: BlobPart[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm;codecs=opus' });
        setAudioBlob(blob);
      };
      
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      // Stop media stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  }, [isRecording]);

  const clearRecording = useCallback(() => {
    setAudioBlob(null);
    setRecordingTime(0);
  }, []);

  return {
    isRecording,
    audioBlob,
    startRecording,
    stopRecording,
    clearRecording,
    recordingTime,
  };
};
```

## Step 2: Create Whisper Transcription API

Add a new API route for audio transcription:

```typescript
// src/app/api/interview/transcribe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { TranscribeResponse } from '@/types/interview';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { success: false, error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Convert File to the format expected by OpenAI
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'en', // Specify language for better accuracy
      response_format: 'text',
    });

    const response: TranscribeResponse = {
      success: true,
      transcript: transcription,
    };

    return NextResponse.json(response);
    
  } catch (error) {
    console.error('Error transcribing audio:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to transcribe audio. Please try again.' 
      },
      { status: 500 }
    );
  }
}
```

## Step 3: Create Audio Recording Component

Build a reusable audio recording component:

```typescript
// src/components/AudioRecorder.tsx
'use client';

import { useState } from 'react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { Mic, MicOff, Play, Pause, Trash2, Upload } from 'lucide-react';

interface AudioRecorderProps {
  onTranscriptionComplete: (transcript: string) => void;
  disabled?: boolean;
}

export default function AudioRecorder({ onTranscriptionComplete, disabled }: AudioRecorderProps) {
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const {
    isRecording,
    audioBlob,
    startRecording,
    stopRecording,
    clearRecording,
    recordingTime,
  } = useAudioRecorder();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayback = () => {
    if (!audioBlob) return;
    
    if (isPlaying) {
      // Stop playback logic would go here
      setIsPlaying(false);
    } else {
      // Play audio
      const audio = new Audio(URL.createObjectURL(audioBlob));
      audio.play();
      setIsPlaying(true);
      
      audio.onended = () => {
        setIsPlaying(false);
      };
    }
  };

  const handleTranscribe = async () => {
    if (!audioBlob) return;

    setIsTranscribing(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch('/api/interview/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        onTranscriptionComplete(data.transcript);
        clearRecording();
      } else {
        alert(data.error || 'Failed to transcribe audio');
      }
    } catch (error) {
      console.error('Error transcribing audio:', error);
      alert('An error occurred while transcribing. Please try again.');
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-gray-900">Voice Answer</h3>
        <div className="text-sm text-gray-500">
          {recordingTime > 0 && formatTime(recordingTime)}
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Record Button */}
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={disabled}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
            isRecording
              ? 'bg-red-100 text-red-700 hover:bg-red-200'
              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
          } disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed`}
        >
          {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{isRecording ? 'Stop' : 'Record'}</span>
        </button>

        {/* Playback Button */}
        {audioBlob && (
          <button
            onClick={handlePlayback}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        )}

        {/* Clear Button */}
        {audioBlob && (
          <button
            onClick={clearRecording}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear</span>
          </button>
        )}

        {/* Transcribe Button */}
        {audioBlob && (
          <button
            onClick={handleTranscribe}
            disabled={isTranscribing}
            className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isTranscribing ? (
              <>
                <div className="w-4 h-4 border-2 border-green-700 border-t-transparent rounded-full animate-spin" />
                <span>Transcribing...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Use This Answer</span>
              </>
            )}
          </button>
        )}
      </div>

      {isRecording && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-red-700">Recording in progress...</span>
          </div>
        </div>
      )}
    </div>
  );
}
```

## Step 4: Update InterviewSimulator Component

Integrate the audio recorder into the main interview component:

```typescript
// Add this import to InterviewSimulator.tsx
import AudioRecorder from './AudioRecorder';

// Add this method inside the InterviewSimulator component
const handleTranscriptionComplete = (transcript: string) => {
  setAnswer(transcript);
  // Optionally auto-submit or let user review first
};

// Add this JSX after the textarea in the "Answer Input" section
<div className="mt-4">
  <AudioRecorder 
    onTranscriptionComplete={handleTranscriptionComplete}
    disabled={isLoading}
  />
</div>
```

## Step 5: Enhanced Error Handling

Update the transcription API with better error handling:

```typescript
// Enhanced error handling for transcribe route
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { success: false, error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Check file size (max 25MB for Whisper)
    if (audioFile.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'Audio file too large. Maximum size is 25MB.' },
        { status: 400 }
      );
    }

    // Check file type
    if (!audioFile.type.startsWith('audio/')) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Please upload an audio file.' },
        { status: 400 }
      );
    }

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'en',
      response_format: 'text',
      temperature: 0.2, // Lower temperature for more consistent results
    });

    if (!transcription || transcription.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'No speech detected in the audio. Please try again.' },
        { status: 400 }
      );
    }

    const response: TranscribeResponse = {
      success: true,
      transcript: transcription.trim(),
    };

    return NextResponse.json(response);
    
  } catch (error: any) {
    console.error('Error transcribing audio:', error);
    
    // Handle specific OpenAI errors
    if (error?.code === 'insufficient_quota') {
      return NextResponse.json(
        { success: false, error: 'API quota exceeded. Please try again later.' },
        { status: 429 }
      );
    }
    
    if (error?.code === 'invalid_api_key') {
      return NextResponse.json(
        { success: false, error: 'Invalid API configuration.' },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to transcribe audio. Please try again.' 
      },
      { status: 500 }
    );
  }
}
```

## Step 6: Update Package Dependencies

Add any additional dependencies you might need:

```bash
npm install --save-dev @types/dom-mediacapture-record
```

## Step 7: Testing Audio Features

Create a test component to verify audio functionality:

```typescript
// src/app/audio-test/page.tsx
'use client';

import AudioRecorder from '@/components/AudioRecorder';

export default function AudioTestPage() {
  const handleTranscription = (transcript: string) => {
    console.log('Transcription received:', transcript);
    alert(`Transcription: ${transcript}`);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Audio Recording Test</h1>
      <AudioRecorder onTranscriptionComplete={handleTranscription} />
    </div>
  );
}
```

## Security Considerations

1. **Microphone Permissions**: Handle permission denials gracefully
2. **File Size Limits**: Prevent large file uploads
3. **Rate Limiting**: Implement rate limiting for transcription API
4. **Data Privacy**: Ensure audio data is not stored unnecessarily

## Cost Optimization

1. **Audio Compression**: Consider compressing audio before sending to Whisper
2. **Local Preprocessing**: Filter out silence to reduce transcription costs
3. **Caching**: Cache common transcriptions if applicable
4. **Usage Monitoring**: Track API usage and set alerts

## Next Steps

After implementing Phase 2, you'll be ready for:
- **Phase 3**: Database integration and user dashboard
- **Phase 4**: Advanced analytics and personalized improvement plans

This completes the audio integration phase, giving users the flexibility to either type or speak their interview answers!
