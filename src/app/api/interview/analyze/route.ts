import { NextRequest, NextResponse } from 'next/server';
import { analyzeInterviewAnswerMultiProvider, aiProviderManager } from '@/lib/ai-providers-simple';
import { generateDemoFeedback } from '@/lib/demo-feedback';
import { AnalyzeAnswerResponse } from '@/types/interview';
import { saveInterviewSession } from '@/lib/database';

export async function POST(request: NextRequest) {
  let requestData: { 
    question: string; 
    answer: string; 
    category: string;
    questionId?: string;
    duration?: number;
    userId?: string;
    isAudioAnswer?: boolean;
    audioPath?: string;
    transcript?: string;
  } | null = null;
  
  try {
    requestData = await request.json();
    const { 
      question, 
      answer, 
      category, 
      questionId, 
      duration = 0,
      userId,
      isAudioAnswer = false,
      audioPath,
      transcript
    } = requestData!;

    // Validate input
    if (!question || !answer) {
      return NextResponse.json(
        { success: false, error: 'Question and answer are required' },
        { status: 400 }
      );
    }

    if (answer.trim().length < 10) {
      return NextResponse.json(
        { success: false, error: 'Answer is too short. Please provide a more detailed response.' },
        { status: 400 }
      );
    }

    // Check if demo mode is enabled
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
    
    let feedback;
    let aiProvider = 'demo';
    
    if (isDemoMode) {
      // Use enhanced demo feedback with content moderation
      feedback = generateDemoFeedback(question, answer, category);
      
      // Add small delay to simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
    } else {
      // Try multiple AI providers with fallback
      const availableProviders = aiProviderManager.getAvailableProviders();
      console.log('Available AI providers:', availableProviders);
      
      if (availableProviders.length === 0) {
        // Fallback to demo mode if no providers available
        console.log('No AI providers available, falling back to demo mode');
        feedback = generateDemoFeedback(question, answer, category);
      } else {
        // Use multi-provider system with fallback
        feedback = await analyzeInterviewAnswerMultiProvider(question, answer, category);
        aiProvider = availableProviders[0]; // Primary provider used
      }
    }

    // Save session to database
    try {
      const sessionData = {
        userId,
        questionId: questionId || `q_${Date.now()}`,
        question,
        answer: transcript || answer, // Use transcript if available
        category,
        difficulty: 'medium', // Default difficulty
        duration,
        isAudioAnswer,
        audioPath,
        transcript,
        feedback,
        aiProvider
      };

      const session = await saveInterviewSession(sessionData);
      console.log('Session saved with ID:', session.id);
    } catch (dbError) {
      console.error('Failed to save session to database:', dbError);
      // Continue without failing the request
    }

    const response: AnalyzeAnswerResponse = {
      success: true,
      feedback,
    };

    return NextResponse.json(response);
    
  } catch (error: unknown) {
    console.error('Error in interview analysis:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    // Handle specific errors with user-friendly messages
    if (errorMessage === 'NO_PROVIDERS_AVAILABLE') {
      // Fallback to demo mode
      if (requestData) {
        const feedback = generateDemoFeedback(requestData.question, requestData.answer, requestData.category);
        
        return NextResponse.json({
          success: true,
          feedback,
          warning: 'Using demo mode - no AI providers configured'
        });
      }
    }
    
    if (errorMessage === 'ALL_PROVIDERS_FAILED') {
      // Fallback to demo mode when all providers fail
      if (requestData) {
        const feedback = generateDemoFeedback(requestData.question, requestData.answer, requestData.category);
        
        return NextResponse.json({
          success: true,
          feedback,
          warning: 'AI providers unavailable - using demo analysis'
        });
      }
    }
    
    if (errorMessage === 'QUOTA_EXCEEDED') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'AI service quota exceeded. Please try again later or check your API billing.',
          errorType: 'quota_exceeded'
        },
        { status: 429 }
      );
    }
    
    if (errorMessage === 'INVALID_API_KEY') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid API key configuration. Please check your environment variables.',
          errorType: 'invalid_api_key'
        },
        { status: 401 }
      );
    }
    
    if (errorMessage === 'RATE_LIMIT_EXCEEDED') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Rate limit exceeded. Please wait a moment and try again.',
          errorType: 'rate_limit'
        },
        { status: 429 }
      );
    }
    
    // Generic error - fallback to demo mode
    if (requestData) {
      const feedback = generateDemoFeedback(requestData.question, requestData.answer, requestData.category);
      
      return NextResponse.json({
        success: true,
        feedback,
        warning: 'AI analysis failed - using demo mode'
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Analysis service temporarily unavailable. Please try again.',
          errorType: 'service_unavailable'
        },
        { status: 503 }
      );
    }
  }
}
