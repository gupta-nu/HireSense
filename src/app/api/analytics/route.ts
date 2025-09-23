import { NextResponse } from 'next/server';
import { getPlatformStats } from '@/lib/database';

export async function GET() {
  try {
    const stats = await getPlatformStats();

    const response = {
      success: true,
      analytics: {
        totalSessions: stats.totalSessions,
        totalUsers: stats.totalUsers,
        averageScore: Math.round(stats.averageScore * 10) / 10,
        categoryStats: stats.categoryStats,
        performanceDistribution: {
          excellent: 0, // Will be calculated
          good: 0,
          needs_improvement: 0
        }
      }
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
