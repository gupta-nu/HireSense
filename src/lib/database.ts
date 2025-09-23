// Database client instance
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Helper functions for interview session management
export async function saveInterviewSession({
  userId,
  questionId,
  question,
  answer,
  category,
  difficulty,
  duration,
  isAudioAnswer = false,
  audioPath,
  transcript,
  feedback,
  aiProvider
}: {
  userId?: string;
  questionId: string;
  question: string;
  answer: string;
  category: string;
  difficulty: string;
  duration: number;
  isAudioAnswer?: boolean;
  audioPath?: string;
  transcript?: string;
  feedback: {
    score: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    overallFeedback: string;
  };
  aiProvider: string;
}) {
  // Ensure user exists before creating session
  if (userId) {
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        name: userId.includes('demo') ? 'Demo User' : undefined,
      }
    });
  }

  const session = await prisma.interviewSession.create({
    data: {
      userId,
      questionId,
      question,
      answer,
      category,
      difficulty,
      duration,
      isAudioAnswer,
      audioPath,
      transcript,
      score: feedback.score,
      strengths: JSON.stringify(feedback.strengths),
      weaknesses: JSON.stringify(feedback.weaknesses),
      suggestions: JSON.stringify(feedback.suggestions),
      overallFeedback: feedback.overallFeedback,
      aiProvider
    }
  });

  // Update user progress if user exists
  if (userId) {
    await updateUserProgress(userId);
  }

  return session;
}

// Update user progress analytics
export async function updateUserProgress(userId: string) {
  // Ensure user exists
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: {
      id: userId,
      name: userId.includes('demo') ? 'Demo User' : undefined,
    }
  });

  const sessions = await prisma.interviewSession.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });

  if (sessions.length === 0) {
    // Create empty progress record for new users
    await prisma.userProgress.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        totalSessions: 0,
        averageScore: 0,
        behavioralAvg: 0,
        technicalAvg: 0,
        situationalAvg: 0,
        generalAvg: 0,
        improvementAreas: JSON.stringify([]),
        strengths: JSON.stringify([]),
      }
    });
    return;
  }

  // Calculate averages
  const totalSessions = sessions.length;
  const averageScore = sessions.reduce((sum, session) => sum + session.score, 0) / totalSessions;

  // Category averages
  const categories = ['behavioral', 'technical', 'situational', 'general'];
  const categoryAvgs: Record<string, number> = {};
  
  categories.forEach(category => {
    const categorySessions = sessions.filter(s => s.category === category);
    categoryAvgs[`${category}Avg`] = categorySessions.length > 0 
      ? categorySessions.reduce((sum, s) => sum + s.score, 0) / categorySessions.length 
      : 0;
  });

  // Analyze improvement areas and strengths from recent sessions
  const recentSessions = sessions.slice(0, 10); // Last 10 sessions
  const allWeaknesses: string[] = [];
  const allStrengths: string[] = [];

  recentSessions.forEach(session => {
    try {
      const weaknesses = JSON.parse(session.weaknesses);
      const strengths = JSON.parse(session.strengths);
      allWeaknesses.push(...weaknesses);
      allStrengths.push(...strengths);
    } catch (e) {
      console.error('Error parsing session feedback:', e);
    }
  });

  // Find most common improvement areas and strengths
  const improvementAreas = getMostCommon(allWeaknesses, 5);
  const strengths = getMostCommon(allStrengths, 5);

  // Upsert user progress
  await prisma.userProgress.upsert({
    where: { userId },
    create: {
      userId,
      totalSessions,
      averageScore,
      behavioralAvg: categoryAvgs.behavioralAvg,
      technicalAvg: categoryAvgs.technicalAvg,
      situationalAvg: categoryAvgs.situationalAvg,
      generalAvg: categoryAvgs.generalAvg,
      improvementAreas: JSON.stringify(improvementAreas),
      strengths: JSON.stringify(strengths),
      lastSessionAt: new Date()
    },
    update: {
      totalSessions,
      averageScore,
      behavioralAvg: categoryAvgs.behavioralAvg,
      technicalAvg: categoryAvgs.technicalAvg,
      situationalAvg: categoryAvgs.situationalAvg,
      generalAvg: categoryAvgs.generalAvg,
      improvementAreas: JSON.stringify(improvementAreas),
      strengths: JSON.stringify(strengths),
      lastSessionAt: new Date()
    }
  });
}

// Get user progress data
export async function getUserProgress(userId: string) {
  // Ensure user and progress exist
  await updateUserProgress(userId);
  
  const progress = await prisma.userProgress.findUnique({
    where: { userId },
    include: {
      user: {
        include: {
          sessions: {
            orderBy: { createdAt: 'desc' },
            take: 20 // Recent sessions
          }
        }
      }
    }
  });

  if (!progress) return null;

  return {
    ...progress,
    improvementAreas: JSON.parse(progress.improvementAreas),
    strengths: JSON.parse(progress.strengths)
  };
}

// Get recent sessions for a user
export async function getUserSessions(userId: string, limit = 10) {
  return prisma.interviewSession.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit
  });
}

// Analytics: Get overall platform statistics
export async function getPlatformStats() {
  const totalSessions = await prisma.interviewSession.count();
  const totalUsers = await prisma.user.count();
  const avgScore = await prisma.interviewSession.aggregate({
    _avg: { score: true }
  });

  const categoryStats = await prisma.interviewSession.groupBy({
    by: ['category'],
    _avg: { score: true },
    _count: { category: true }
  });

  return {
    totalSessions,
    totalUsers,
    averageScore: avgScore._avg.score || 0,
    categoryStats: categoryStats.map(stat => ({
      category: stat.category,
      averageScore: stat._avg.score || 0,
      sessionCount: stat._count.category
    }))
  };
}

// Helper function to find most common items in an array
function getMostCommon(arr: string[], limit: number): string[] {
  const frequency: Record<string, number> = {};
  
  arr.forEach(item => {
    frequency[item] = (frequency[item] || 0) + 1;
  });

  return Object.entries(frequency)
    .sort(([,a], [,b]) => b - a)
    .slice(0, limit)
    .map(([item]) => item);
}

export default prisma;
