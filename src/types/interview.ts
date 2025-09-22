// Core interview types
export interface InterviewQuestion {
  id: string;
  category: 'behavioral' | 'technical' | 'situational' | 'general';
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  tags: string[];
}

export interface InterviewFeedback {
  score: number; // 1-10 scale
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  overallFeedback: string;
}

export interface InterviewSession {
  id: string;
  userId?: string;
  questionId: string;
  question: string;
  answer: string;
  feedback: InterviewFeedback;
  duration: number; // in seconds
  createdAt: Date;
  isAudioAnswer: boolean;
}

export interface UserProgress {
  totalSessions: number;
  averageScore: number;
  categoryScores: Record<string, number>;
  improvementAreas: string[];
  strengths: string[];
}

// API Response types
export interface AnalyzeAnswerResponse {
  success: boolean;
  feedback?: InterviewFeedback;
  error?: string;
}

export interface TranscribeResponse {
  success: boolean;
  transcript?: string;
  error?: string;
}
