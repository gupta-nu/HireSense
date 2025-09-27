
'use client';

import { useState, useEffect, useRef } from 'react';
import { InterviewQuestion, InterviewFeedback } from '@/types/interview';
import { getRandomQuestion } from '@/lib/interview-utils';
import { Mic, MicOff, Send, RefreshCw, Clock, BarChart3, Volume2, Building } from 'lucide-react';
import ProgressDashboard from './ProgressDashboard';

// Declare global interface for speech recognition
declare global {
  interface Window {
    SpeechRecognition: unknown;
    webkitSpeechRecognition: unknown;
  }
}

interface CustomInterviewData {
  companyName: string;
  positionTitle: string;
  customQuestions: string[];
  focusAreas: string[];
  preparationContext: {
    culture: string[];
    values: string[];
    keyRequirements: string[];
  };
}

interface InterviewSimulatorProps {
  initialQuestion?: InterviewQuestion;
  userId?: string;
}

export default function InterviewSimulator({ initialQuestion, userId }: InterviewSimulatorProps) {
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [timer, setTimer] = useState(0);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isAudioMode, setIsAudioMode] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [useBrowserSpeech, setUseBrowserSpeech] = useState(false);
  const [customInterviewData, setCustomInterviewData] = useState<CustomInterviewData | null>(null);
  const [customQuestionIndex, setCustomQuestionIndex] = useState(0);
  const [isCustomMode, setIsCustomMode] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const speechRecognitionRef = useRef<{ stop: () => void } | null>(null);

  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

  // Check for custom interview data from research agent
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    
    if (mode === 'custom') {
      const customData = localStorage.getItem('customInterviewData');
      if (customData) {
        try {
          const parsedData: CustomInterviewData = JSON.parse(customData);
          setCustomInterviewData(parsedData);
          setIsCustomMode(true);
          setCustomQuestionIndex(0);
        } catch (error) {
          console.error('Failed to parse custom interview data:', error);
        }
      }
    }
  }, []);

  // Initialize question and start session timer
  useEffect(() => {
    if (!currentQuestion) {
      if (isCustomMode && customInterviewData) {
        // Create custom question from research data
        const questionText = customInterviewData.customQuestions[customQuestionIndex] || 'Tell me about yourself.';
        const customQuestion: InterviewQuestion = {
          id: `custom-${customQuestionIndex}`,
          category: 'behavioral',
          difficulty: 'medium',
          question: questionText,
          tags: customInterviewData.focusAreas
        };
        setCurrentQuestion(customQuestion);
      } else {
        setCurrentQuestion(initialQuestion || getRandomQuestion());
      }
      setSessionStartTime(new Date());
    }
  }, [initialQuestion, currentQuestion, isCustomMode, customInterviewData, customQuestionIndex]);

  // Timer for answer duration
  useEffect(() => {
    if (sessionStartTime && !feedback) {
      timerRef.current = setInterval(() => {
        setTimer(Math.floor((Date.now() - sessionStartTime.getTime()) / 1000));
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionStartTime, feedback]);

  // Audio recording functions
  const startRecording = async () => {
    try {
      // Check if browser speech recognition is available and preferred
      const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
      
      if (useBrowserSpeech && SpeechRecognitionClass) {
        startBrowserSpeechRecognition();
        return;
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
        
        // Automatically transcribe when recording stops
        await transcribeAudio(audioBlob);
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setIsAudioMode(true);
      
      if (!sessionStartTime) {
        setSessionStartTime(new Date());
      }
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check permissions and try again.');
    }
  };

  const startBrowserSpeechRecognition = () => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognitionClass) {
      alert('Speech recognition not supported in this browser. Using microphone recording instead.');
      setUseBrowserSpeech(false);
      startRecording();
      return;
    }

    const recognition = new (SpeechRecognitionClass as any)();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
      setIsAudioMode(true);
      if (!sessionStartTime) {
        setSessionStartTime(new Date());
      }
    };

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript + ' ';
        }
      }
      if (transcript) {
        setAnswer(prev => prev + transcript);
      }
    };

    recognition.onerror = (event: { error: string }) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
      if (event.error === 'not-allowed') {
        alert('Microphone access denied. Please enable microphone permissions and try again.');
      } else {
        alert('Speech recognition failed. You can type your answer instead.');
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    speechRecognitionRef.current = recognition;
    recognition.start();
  };

  const stopRecording = () => {
    if (speechRecognitionRef.current && useBrowserSpeech) {
      speechRecognitionRef.current.stop();
      setIsRecording(false);
    } else if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const transcribeAudio = async (blob?: Blob) => {
    const audioToTranscribe = blob || audioBlob;
    if (!audioToTranscribe) return;

    setIsTranscribing(true);
    const formData = new FormData();
    formData.append('audio', audioToTranscribe, 'interview-answer.webm');

    // Smart cascade of transcription services
    const transcriptionServices = [
      { name: 'Groq Whisper', endpoint: '/api/audio/transcribe-groq', description: 'Fast & Free' },
      { name: 'Hugging Face', endpoint: '/api/audio/transcribe-hf', description: 'Free tier available' },
      { name: 'AssemblyAI', endpoint: '/api/audio/transcribe-assemblyai', description: 'High quality' },
      { name: 'OpenAI Whisper', endpoint: '/api/audio/transcribe', description: 'Premium service' }
    ];

    let transcriptionSuccess = false;
    let lastError = '';

    for (const service of transcriptionServices) {
      try {
        console.log(`Trying ${service.name} transcription...`);
        
        const response = await fetch(service.endpoint, {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (response.ok && data.success) {
          console.log(`✅ ${service.name} transcription successful!`);
          setAnswer(data.transcription || data.transcript);
          setAudioBlob(null); // Clear audio after successful transcription
          transcriptionSuccess = true;
          break;
        } else {
          console.log(`❌ ${service.name} failed:`, data.error);
          lastError = data.error || 'Unknown error';
          
          // Don't continue if it's a configuration issue
          if (data.error?.includes('API key not configured')) {
            continue; // Try next service
          }
        }
      } catch (error: unknown) {
        const err = error as { message?: string };
        console.log(`❌ ${service.name} error:`, err.message);
        lastError = err.message || 'Unknown error';
        continue; // Try next service
      }
    }

    if (!transcriptionSuccess) {
      // All services failed, fallback to browser speech recognition for future
      setUseBrowserSpeech(true);
      alert(`🎤 All transcription services failed: ${lastError}\n\nSwitching to browser speech recognition for future recordings.\nYou can also type your answer manually below.`);
    }

    setIsTranscribing(false);
  };

  const analyzeAnswer = async () => {
    if (!answer.trim() || !currentQuestion) {
      alert('Please provide an answer before submitting.');
      return;
    }

    setIsLoading(true);
    const analysisStartTime = Date.now();
    
    try {
      const sessionDuration = sessionStartTime 
        ? Math.floor((Date.now() - sessionStartTime.getTime()) / 1000)
        : 0;

      const requestBody = {
        question: currentQuestion.question,
        answer: answer.trim(),
        category: currentQuestion.category,
        questionId: currentQuestion.id,
        duration: sessionDuration,
        userId: userId || undefined,
        isAudioAnswer: isAudioMode,
        audioPath: audioBlob ? 'audio-recorded' : undefined
      };

      const response = await fetch('/api/interview/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (data.success) {
        setFeedback(data.feedback);
        
        // Show warning if using fallback mode
        if (data.warning) {
          console.warn('API Warning:', data.warning);
        }

        const analysisTime = Date.now() - analysisStartTime;
        console.log(`Analysis completed in ${analysisTime}ms`);
      } else {
        // Handle specific error types
        if (data.errorType === 'quota_exceeded') {
          alert(`❌ OpenAI Quota Exceeded\n\n${data.error}\n\nSolutions:\n• Check your OpenAI billing at https://platform.openai.com/account/billing\n• Add a payment method if using free credits\n• Wait for quota reset if on a paid plan`);
        } else if (data.errorType === 'invalid_api_key') {
          alert(`❌ API Key Issue\n\n${data.error}\n\nSolutions:\n• Check your .env.local file\n• Verify your API key at https://platform.openai.com/api-keys\n• Restart the development server`);
        } else if (data.errorType === 'rate_limit') {
          alert(`❌ Rate Limited\n\n${data.error}\n\nPlease wait a moment before trying again.`);
        } else {
          alert(`❌ Error: ${data.error}`);
        }
      }
    } catch (error) {
      console.error('Error analyzing answer:', error);
      alert('❌ Network Error\n\nFailed to connect to the analysis service. Please check your internet connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getNewQuestion = () => {
    if (isCustomMode && customInterviewData) {
      // Move to next custom question
      const nextIndex = customQuestionIndex + 1;
      if (nextIndex < customInterviewData.customQuestions.length) {
        setCustomQuestionIndex(nextIndex);
        const questionText = customInterviewData.customQuestions[nextIndex];
        const customQuestion: InterviewQuestion = {
          id: `custom-${nextIndex}`,
          category: 'behavioral',
          difficulty: 'medium',
          question: questionText,
          tags: customInterviewData.focusAreas
        };
        setCurrentQuestion(customQuestion);
      } else {
        // End of custom questions, show completion message
        alert(`🎉 Custom Interview Complete!\n\nYou've completed all ${customInterviewData.customQuestions.length} questions for ${customInterviewData.positionTitle} at ${customInterviewData.companyName}.\n\nGreat job preparing for your interview!`);
        return;
      }
    } else {
      setCurrentQuestion(getRandomQuestion());
    }
    setAnswer('');
    setFeedback(null);
    setTimer(0);
    setSessionStartTime(new Date());
    setAudioBlob(null);
    setIsAudioMode(false);
    
    // Stop recording if active
    if (isRecording) {
      stopRecording();
    }
  };

  // Show loading state while question is being initialized
  if (!currentQuestion) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Interview Coach</h1>
          <p className="text-gray-600">Loading interview question...</p>
        </div>
      </div>
    );
  }

  const getScoreBadgeColor = (score: number) => {
    if (score >= 8) return 'bg-green-100 text-green-800';
    if (score >= 6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Interview Coach</h1>
        <p className="text-gray-600">Practice interviews and get instant AI-powered feedback</p>
        <div className="flex items-center justify-center gap-4 mt-3">
          {isCustomMode && customInterviewData && (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
              <Building className="w-4 h-4 mr-1" />
              {customInterviewData.companyName} - {customInterviewData.positionTitle} ({customQuestionIndex + 1}/{customInterviewData.customQuestions.length})
            </div>
          )}
          {isDemoMode && (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              Demo Mode - Using simulated AI feedback
            </div>
          )}
          {userId && (
            <button
              onClick={() => setShowProgress(!showProgress)}
              className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 hover:bg-green-200 transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              <span>{showProgress ? 'Hide' : 'View'} Progress</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Dashboard */}
      {userId && (
        <ProgressDashboard userId={userId} isVisible={showProgress} />
      )}

      {/* Question Card */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              currentQuestion.category === 'behavioral' ? 'bg-blue-100 text-blue-800' :
              currentQuestion.category === 'technical' ? 'bg-purple-100 text-purple-800' :
              currentQuestion.category === 'situational' ? 'bg-orange-100 text-orange-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {currentQuestion.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              {currentQuestion.difficulty}
            </span>
          </div>
          <button
            onClick={getNewQuestion}
            className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>New Question</span>
          </button>
        </div>
        
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Interview Question:</h2>
        <p className="text-gray-700 text-lg leading-relaxed">{currentQuestion.question}</p>
      </div>

      {/* Answer Input */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Your Answer:</h3>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</span>
          </div>
        </div>
        
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={
            isTranscribing 
              ? "Converting your voice to text..."
              : isRecording 
                ? "Recording your voice answer... Stop recording when finished."
                : "Type your answer here or use the microphone to record your response. Your voice will be automatically converted to text."
          }
          className="w-full h-40 p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
          disabled={isLoading || isRecording || isTranscribing}
        />
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-2">
            {/* Audio Recording Controls */}
            {!isRecording ? (
              <div className="flex items-center space-x-2">
                {useBrowserSpeech && (
                  <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    Browser Speech
                  </span>
                )}
                <button
                  onClick={startRecording}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  disabled={isLoading || isTranscribing}
                >
                  <Mic className="w-4 h-4" />
                  <span>{useBrowserSpeech ? 'Start Speaking' : 'Record Answer'}</span>
                </button>
              </div>
            ) : (
              <button
                onClick={stopRecording}
                className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
              >
                <MicOff className="w-4 h-4" />
                <span>{useBrowserSpeech ? 'Stop Speaking' : 'Stop Recording'}</span>
              </button>
            )}

            {/* Audio Processing - Only show if transcription failed */}
            {audioBlob && !isRecording && answer.length === 0 && (
              <button
                onClick={() => transcribeAudio()}
                disabled={isTranscribing}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors disabled:opacity-50"
              >
                {isTranscribing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-purple-700 border-t-transparent rounded-full animate-spin" />
                    <span>Transcribing...</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Retry Transcription</span>
                  </>
                )}
              </button>
            )}

            <span className="text-sm text-gray-500">
              {answer.length} characters
              {isAudioMode && (
                <span className="ml-2 text-blue-600">
                  ({useBrowserSpeech ? 'Live Speech' : 'Audio Mode'})
                </span>
              )}
              {isTranscribing && (
                <span className="ml-2 text-purple-600 animate-pulse">
                  Converting audio...
                </span>
              )}
            </span>
          </div>
          
          <button
            onClick={analyzeAnswer}
            disabled={isLoading || !answer.trim() || isRecording || isTranscribing}
            className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Get Feedback</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feedback Display */}
      {feedback && (
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">AI Feedback</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBadgeColor(feedback.score)}`}>
              Score: {feedback.score}/10
            </span>
          </div>

          <div className="space-y-4">
            {/* Overall Feedback */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Overall Assessment:</h4>
              <p className="text-gray-700 leading-relaxed">{feedback.overallFeedback}</p>
            </div>

            {/* Strengths */}
            {feedback.strengths.length > 0 && (
              <div>
                <h4 className="font-semibold text-green-800 mb-2">Strengths:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {feedback.strengths.map((strength, index) => (
                    <li key={index} className="text-green-700">{strength}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Areas for Improvement */}
            {feedback.weaknesses.length > 0 && (
              <div>
                <h4 className="font-semibold text-red-800 mb-2">Areas for Improvement:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {feedback.weaknesses.map((weakness, index) => (
                    <li key={index} className="text-red-700">{weakness}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions */}
            {feedback.suggestions.length > 0 && (
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">Suggestions for Improvement:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {feedback.suggestions.map((suggestion, index) => (
                    <li key={index} className="text-blue-700">{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
