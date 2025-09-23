import { NextRequest, NextResponse } from 'next/server';
import { getUserProgress, getUserSessions } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const progress = await getUserProgress(userId);
    const recentSessions = await getUserSessions(userId, 10);

    if (!progress) {
      return NextResponse.json({
        success: true,
        progress: {
          totalSessions: 0,
          averageScore: 0,
          categoryScores: {
            behavioral: 0,
            technical: 0,
            situational: 0,
            general: 0
          },
          improvementAreas: [],
          strengths: [],
          recentSessions: []
        }
      });
    }

    const response = {
      success: true,
      progress: {
        totalSessions: progress.totalSessions,
        averageScore: progress.averageScore,
        categoryScores: {
          behavioral: progress.behavioralAvg,
          technical: progress.technicalAvg,
          situational: progress.situationalAvg,
          general: progress.generalAvg
        },
        improvementAreas: progress.improvementAreas,
        strengths: progress.strengths,
        weeklyGoal: progress.weeklyGoal,
        monthlyGoal: progress.monthlyGoal,
        lastSessionAt: progress.lastSessionAt,
        recentSessions: recentSessions.map(session => ({
          id: session.id,
          question: session.question,
          score: session.score,
          category: session.category,
          createdAt: session.createdAt,
          duration: session.duration
        }))
      }
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching user progress:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user progress' },
      { status: 500 }
    );
  }
}
