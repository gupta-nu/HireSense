'use client';

import { useState, useEffect, useCallback } from 'react';
import { BarChart3, TrendingUp, Calendar, Target, Star, AlertCircle } from 'lucide-react';

interface ProgressData {
  totalSessions: number;
  averageScore: number;
  categoryScores: {
    behavioral: number;
    technical: number;
    situational: number;
    general: number;
  };
  improvementAreas: string[];
  strengths: string[];
  weeklyGoal: number;
  monthlyGoal: number;
  lastSessionAt?: string;
  recentSessions: Array<{
    id: string;
    question: string;
    score: number;
    category: string;
    createdAt: string;
    duration: number;
  }>;
}

interface ProgressDashboardProps {
  userId: string;
  isVisible: boolean;
}

export default function ProgressDashboard({ userId, isVisible }: ProgressDashboardProps) {
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProgress = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/user/progress?userId=${userId}`);
      const data = await response.json();
      
      if (data.success) {
        setProgress(data.progress);
      } else {
        setError(data.error || 'Failed to fetch progress');
      }
    } catch (err) {
      setError('Network error while fetching progress');
      console.error('Progress fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isVisible && userId) {
      fetchProgress();
    }
  }, [isVisible, userId, fetchProgress]);

  if (!isVisible) return null;

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-gray-600">Loading progress...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center space-x-2 text-red-600">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="text-center py-8">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No progress data available yet.</p>
          <p className="text-sm text-gray-500 mt-2">Complete some interview sessions to see your progress!</p>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 8) return 'bg-green-100';
    if (score >= 6) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" />
          Your Progress
        </h3>
        <button
          onClick={fetchProgress}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          Refresh
        </button>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-800">Total Sessions</p>
              <p className="text-2xl font-bold text-blue-900">{progress.totalSessions}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className={`rounded-lg p-4 ${getScoreBg(progress.averageScore)}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">Average Score</p>
              <p className={`text-2xl font-bold ${getScoreColor(progress.averageScore)}`}>
                {progress.averageScore.toFixed(1)}/10
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-gray-600" />
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-800">Weekly Goal</p>
              <p className="text-2xl font-bold text-purple-900">{progress.weeklyGoal}</p>
            </div>
            <Target className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Category Performance */}
      <div>
        <h4 className="font-semibold text-gray-800 mb-3">Performance by Category</h4>
        <div className="space-y-3">
          {Object.entries(progress.categoryScores).map(([category, score]) => (
            <div key={category} className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 capitalize w-24">
                {category}
              </span>
              <div className="flex-1 mx-4 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    score >= 8 ? 'bg-green-500' : score >= 6 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${(score / 10) * 100}%` }}
                />
              </div>
              <span className={`text-sm font-semibold ${getScoreColor(score)} w-12 text-right`}>
                {score.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths and Improvement Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {progress.strengths.length > 0 && (
          <div>
            <h4 className="font-semibold text-green-800 mb-2 flex items-center">
              <Star className="w-4 h-4 mr-1" />
              Key Strengths
            </h4>
            <ul className="text-sm text-green-700 space-y-1">
              {progress.strengths.slice(0, 3).map((strength, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>
        )}

        {progress.improvementAreas.length > 0 && (
          <div>
            <h4 className="font-semibold text-orange-800 mb-2 flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" />
              Focus Areas
            </h4>
            <ul className="text-sm text-orange-700 space-y-1">
              {progress.improvementAreas.slice(0, 3).map((area, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-orange-500 mr-2">•</span>
                  {area}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Recent Sessions */}
      {progress.recentSessions.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-800 mb-3">Recent Sessions</h4>
          <div className="space-y-2">
            {progress.recentSessions.slice(0, 5).map((session) => (
              <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {session.question.length > 60 ? session.question.substring(0, 60) + '...' : session.question}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      session.category === 'behavioral' ? 'bg-blue-100 text-blue-800' :
                      session.category === 'technical' ? 'bg-purple-100 text-purple-800' :
                      session.category === 'situational' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {session.category}
                    </span>
                    <span className="text-xs text-gray-500">
                      {Math.floor(session.duration / 60)}:{(session.duration % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBg(session.score)} ${getScoreColor(session.score)}`}>
                  {session.score}/10
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
