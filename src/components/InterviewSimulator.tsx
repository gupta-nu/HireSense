'use client';

import { useState, useEffect } from 'react';
import { InterviewQuestion, InterviewFeedback } from '@/types/interview';
import { getRandomQuestion } from '@/lib/interview-utils';
import { Mic, MicOff, Send, RefreshCw, Clock } from 'lucide-react';

interface InterviewSimulatorProps {
  initialQuestion?: InterviewQuestion;
}

export default function InterviewSimulator({ initialQuestion }: InterviewSimulatorProps) {
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);

  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

  // Initialize question on client side to avoid hydration mismatch
  useEffect(() => {
    if (!currentQuestion) {
      setCurrentQuestion(initialQuestion || getRandomQuestion());
    }
  }, [initialQuestion, currentQuestion]);

  const analyzeAnswer = async () => {
    if (!answer.trim() || !currentQuestion) {
      alert('Please provide an answer before submitting.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/interview/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: currentQuestion.question,
          answer: answer.trim(),
          category: currentQuestion.category,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setFeedback(data.feedback);
        
        // Show warning if using fallback mode
        if (data.warning) {
          console.warn('API Warning:', data.warning);
        }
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
    setCurrentQuestion(getRandomQuestion());
    setAnswer('');
    setFeedback(null);
    setTimer(0);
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
        {isDemoMode && (
          <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            Demo Mode - Using simulated AI feedback
          </div>
        )}
      </div>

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
          placeholder="Type your answer here... Aim for a detailed response that demonstrates your skills and experience."
          className="w-full h-40 p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isLoading}
        />
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsRecording(!isRecording)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                isRecording 
                  ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              disabled={isLoading}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isRecording ? 'Stop Recording' : 'Voice Answer'}</span>
            </button>
            <span className="text-sm text-gray-500">
              {answer.length} characters
            </span>
          </div>
          
          <button
            onClick={analyzeAnswer}
            disabled={isLoading || !answer.trim()}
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
