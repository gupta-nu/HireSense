import { NextRequest, NextResponse } from 'next/server';
import { analyzeInterviewAnswer } from '@/lib/openai';
import { AnalyzeAnswerResponse } from '@/types/interview';

export async function POST(request: NextRequest) {
  try {
    const { question, answer, category } = await request.json();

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

    // Analyze the answer using OpenAI
    const feedback = await analyzeInterviewAnswer(question, answer, category);

    const response: AnalyzeAnswerResponse = {
      success: true,
      feedback,
    };

    return NextResponse.json(response);
    
  } catch (error) {
    console.error('Error in interview analysis:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to analyze answer. Please try again.' 
      },
      { status: 500 }
    );
  }
}
