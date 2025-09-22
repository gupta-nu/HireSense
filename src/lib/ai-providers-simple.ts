import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Groq from 'groq-sdk';
import { FeedbackType, FeedbackSchema } from './interview-utils';

// Interface for AI provider responses
interface AIProvider {
  name: string;
  analyze: (question: string, answer: string, category: string) => Promise<FeedbackType>;
  isAvailable: boolean;
}

// Content moderation keywords
const INAPPROPRIATE_KEYWORDS = [
  'knife', 'kill', 'murder', 'violence', 'threat', 'harm', 'hurt', 'attack', 'weapon',
  'stab', 'shoot', 'fight', 'punch', 'hit', 'beat', 'slap', 'kick', 'throat', 'blood',
  'death', 'die', 'torture', 'abuse', 'assault', 'criminal', 'illegal', 'stupid', 'idiot',
  'hate', 'revenge', 'destroy', 'ruin', 'sabotage', 'mama', 'ur mama', 'your mama',
  'motherfucker', 'motherf', 'cukere', 'fuck', 'shit', 'damn', 'hell', 'bitch', 'asshole',
  'wtf', 'tbh', 'waaa', 'wowo', 'dingdong', 'ding dong', 'lalala', 'cha cha', 'voo',
  'rock your body', 'come come on', 'show me how', 'lesgoo', 'lets go'
];

// Additional patterns for nonsensical or inappropriate responses
const INAPPROPRIATE_PATTERNS = [
  /ur mama/gi,
  /your mama/gi,
  /motherf\w*/gi,
  /waaa+/gi,
  /wo+wo+/gi,
  /cha\s*cha/gi,
  /lalala/gi,
  /voo+/gi,
  /come\s+come\s+on/gi,
  /rock\s+ur?\s+body/gi,
  /show\s+me\s+how/gi,
  /i\s+don'?t\s+know/gi
];

// Check for inappropriate content
function detectInappropriateContent(answer: string): boolean {
  const lowerAnswer = answer.toLowerCase();
  
  // Check keywords
  const hasKeywords = INAPPROPRIATE_KEYWORDS.some(keyword => lowerAnswer.includes(keyword));
  
  // Check patterns
  const hasPatterns = INAPPROPRIATE_PATTERNS.some(pattern => pattern.test(answer));
  
  // Check for nonsensical content (too many random characters or repeated nonsense)
  const hasExcessiveNonsense = /(\w{1,3}\s+){8,}/.test(answer) || // Too many short words
                              /[a-z]{15,}/.test(lowerAnswer) || // Very long nonsense words
                              /(wa+|wo+|cha+|la+|vo+){3,}/gi.test(answer); // Repeated nonsense sounds
  
  return hasKeywords || hasPatterns || hasExcessiveNonsense;
}

// Generate feedback for inappropriate content
function generateInappropriateFeedback(): FeedbackType {
  return {
    score: 1,
    strengths: [],
    weaknesses: [
      "Response contains inappropriate or unprofessional content",
      "Answer is not suitable for a professional interview setting",
      "Content suggests behavior that would be concerning to employers"
    ],
    suggestions: [
      "Provide a professional, constructive response that focuses on communication and collaboration",
      "Consider how you would handle disagreements through proper channels and respectful dialogue",
      "Think about conflict resolution strategies that demonstrate maturity and professionalism",
      "Research best practices for workplace communication and disagreement resolution"
    ],
    overallFeedback: "This response is completely inappropriate for a professional interview. Interview answers should always be professional, constructive, and demonstrate your ability to handle workplace situations maturely. Please provide a response that shows how you would use proper communication channels, seek to understand different perspectives, and work collaboratively to resolve disagreements."
  };
}

// Parse JSON response from AI providers
function parseAIResponse(text: string): FeedbackType {
  try {
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    return FeedbackSchema.parse(parsed);
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    
    // Fallback: create structured response from unstructured text
    return {
      score: 5,
      strengths: ["Provided a response to the question"],
      weaknesses: ["Could be more detailed"],
      suggestions: ["Practice providing more specific examples"],
      overallFeedback: text.substring(0, 200) + "..."
    };
  }
}

// OpenAI Provider
class OpenAIProvider implements AIProvider {
  name = 'OpenAI';
  private client: OpenAI | null;
  
  constructor() {
    this.client = process.env.OPENAI_API_KEY 
      ? new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        })
      : null;
  }
  
  get isAvailable(): boolean {
    return !!process.env.OPENAI_API_KEY;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    if (!this.client) {
      throw new Error('OpenAI client not available');
    }
    
    const prompt = this.createPrompt(question, answer, category);
    
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1000,
    });
    
    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('No response content');
    
    return parseAIResponse(content);
  }
  
  private createPrompt(question: string, answer: string, category: string): string {
    return `You are an experienced HR interviewer. Analyze this interview answer and provide feedback in JSON format.

Question: ${question}
Answer: ${answer}
Category: ${category}

Provide feedback as JSON with this exact structure:
{
  "score": number (1-10),
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "overallFeedback": "detailed paragraph"
}

Be constructive and professional in your feedback.`;
  }
}

// Anthropic Claude Provider
class AnthropicProvider implements AIProvider {
  name = 'Anthropic';
  private client: Anthropic | null;
  
  constructor() {
    this.client = process.env.ANTHROPIC_API_KEY 
      ? new Anthropic({
          apiKey: process.env.ANTHROPIC_API_KEY,
        })
      : null;
  }
  
  get isAvailable(): boolean {
    return !!process.env.ANTHROPIC_API_KEY;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    if (!this.client) {
      throw new Error('Anthropic client not available');
    }
    
    const prompt = this.createPrompt(question, answer, category);
    
    const response = await this.client.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });
    
    const content = response.content[0];
    if (content.type !== 'text') throw new Error('Unexpected response type');
    
    return parseAIResponse(content.text);
  }
  
  private createPrompt(question: string, answer: string, category: string): string {
    return `You are an experienced HR interviewer. Analyze this interview answer and provide feedback in JSON format.

Question: ${question}
Answer: ${answer}
Category: ${category}

Provide feedback as JSON with this exact structure:
{
  "score": number (1-10),
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "overallFeedback": "detailed paragraph"
}

Be constructive and professional in your feedback.`;
  }
}

// Google Gemini Provider
class GeminiProvider implements AIProvider {
  name = 'Gemini';
  private client: GoogleGenerativeAI | null;
  
  constructor() {
    this.client = process.env.GOOGLE_API_KEY 
      ? new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)
      : null;
  }
  
  get isAvailable(): boolean {
    return !!process.env.GOOGLE_API_KEY;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    if (!this.client) {
      throw new Error('Gemini client not available');
    }
    
    const model = this.client.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = this.createPrompt(question, answer, category);
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return parseAIResponse(text);
  }
  
  private createPrompt(question: string, answer: string, category: string): string {
    return `You are an experienced HR interviewer. Analyze this interview answer and provide feedback in JSON format.

Question: ${question}
Answer: ${answer}
Category: ${category}

Provide feedback as JSON with this exact structure:
{
  "score": number (1-10),
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "overallFeedback": "detailed paragraph"
}

Be constructive and professional in your feedback.`;
  }
}

// Groq Provider
class GroqProvider implements AIProvider {
  name = 'Groq';
  private client: Groq | null = null;
  
  constructor() {
    if (process.env.GROQ_API_KEY) {
      this.client = new Groq({
        apiKey: process.env.GROQ_API_KEY,
      });
    }
  }
  
  get isAvailable(): boolean {
    return !!process.env.GROQ_API_KEY && !!this.client;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    if (!this.client) {
      throw new Error('Groq client not initialized');
    }
    
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    const prompt = this.createPrompt(question, answer, category);
    
    const response = await this.client.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant',  // Updated to current available model
      temperature: 0.2,  // Lower for more consistent feedback
      max_tokens: 1500,  // More tokens for detailed feedback
    });
    
    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('No response content');
    
    return parseAIResponse(content);
  }
  
  private createPrompt(question: string, answer: string, category: string): string {
    return `You are an experienced HR interviewer. Analyze this interview answer and provide feedback in JSON format.

Question: ${question}
Answer: ${answer}
Category: ${category}

Provide feedback as JSON with this exact structure:
{
  "score": number (1-10),
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "overallFeedback": "detailed paragraph"
}

Be constructive and professional in your feedback.`;
  }
}

// Multi-provider manager
class AIProviderManager {
  private providers: AIProvider[];
  
  constructor() {
    this.providers = [
      new GroqProvider(),      // Primary provider - fast and reliable
      new OpenAIProvider(),
      new AnthropicProvider(),
      new GeminiProvider(),
    ];
  }
  
  async analyzeWithFallback(question: string, answer: string, category: string): Promise<FeedbackType> {
    const availableProviders = this.providers.filter(p => p.isAvailable);
    
    if (availableProviders.length === 0) {
      throw new Error('NO_PROVIDERS_AVAILABLE');
    }
    
    for (const provider of availableProviders) {
      try {
        console.log(`Trying ${provider.name} provider...`);
        const result = await provider.analyze(question, answer, category);
        console.log(`✅ ${provider.name} provider succeeded`);
        return result;
      } catch (error) {
        console.log(`❌ ${provider.name} provider failed:`, error);
        continue;
      }
    }
    
    throw new Error('ALL_PROVIDERS_FAILED');
  }
  
  getAvailableProviders(): string[] {
    return this.providers.filter(p => p.isAvailable).map(p => p.name);
  }
}

// Export the main function
export const aiProviderManager = new AIProviderManager();

export async function analyzeInterviewAnswerMultiProvider(
  question: string,
  answer: string,
  category: string = 'general'
): Promise<FeedbackType> {
  return await aiProviderManager.analyzeWithFallback(question, answer, category);
}
