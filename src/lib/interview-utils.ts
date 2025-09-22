import { z } from 'zod';

// Zod schema for validating LLM output
export const FeedbackSchema = z.object({
  score: z.number().min(1).max(10).describe('Interview answer score from 1-10'),
  strengths: z.array(z.string()).describe('List of strengths in the answer'),
  weaknesses: z.array(z.string()).describe('List of areas for improvement'),
  suggestions: z.array(z.string()).describe('Specific actionable suggestions for improvement'),
  overallFeedback: z.string().describe('Overall detailed feedback paragraph')
});

export type FeedbackType = z.infer<typeof FeedbackSchema>;

// Sample interview questions for different categories
export const SAMPLE_QUESTIONS = {
  behavioral: [
    "Tell me about a time when you had to work with a difficult team member. How did you handle the situation?",
    "Describe a challenging project you worked on. What made it challenging and how did you overcome the obstacles?",
    "Give me an example of a time when you had to learn something completely new for work. How did you approach it?",
    "Tell me about a time when you made a mistake at work. How did you handle it?",
    "Describe a situation where you had to persuade someone to see things your way."
  ],
  technical: [
    "Explain the difference between synchronous and asynchronous programming.",
    "How would you optimize a slow-running database query?",
    "Describe the concept of dependency injection and its benefits.",
    "What are the key principles of RESTful API design?",
    "Explain the difference between unit testing and integration testing."
  ],
  situational: [
    "How would you handle a situation where you're given a tight deadline but insufficient resources?",
    "What would you do if you discovered a security vulnerability in production code?",
    "How would you approach leading a team of developers who are more experienced than you?",
    "What would you do if a client kept changing requirements mid-project?",
    "How would you handle disagreement with your manager about a technical decision?"
  ],
  general: [
    "Why are you interested in this position?",
    "Where do you see yourself in 5 years?",
    "What motivates you in your work?",
    "How do you stay updated with industry trends and technologies?",
    "What's your greatest professional achievement?"
  ]
};

export function getRandomQuestion(category?: string) {
  if (category && category in SAMPLE_QUESTIONS) {
    const questions = SAMPLE_QUESTIONS[category as keyof typeof SAMPLE_QUESTIONS];
    return {
      id: Math.random().toString(36).substr(2, 9),
      category: category as 'general' | 'behavioral' | 'technical' | 'situational',
      difficulty: 'medium' as const,
      question: questions[Math.floor(Math.random() * questions.length)],
      tags: [category]
    };
  }
  
  // Random category if none specified
  const categories = Object.keys(SAMPLE_QUESTIONS);
  const randomCategory = categories[Math.floor(Math.random() * categories.length)];
  return getRandomQuestion(randomCategory);
}
