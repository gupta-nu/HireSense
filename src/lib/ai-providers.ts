import { ChatOpenAI } from '@langchain/openai';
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
  'hate', 'revenge', 'destroy', 'ruin', 'sabotage'
];

// Check for inappropriate content
function detectInappropriateContent(answer: string): boolean {
  const lowerAnswer = answer.toLowerCase();
  return INAPPROPRIATE_KEYWORDS.some(keyword => lowerAnswer.includes(keyword));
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

// OpenAI Provider
class OpenAIProvider implements AIProvider {
  name = 'OpenAI';
  private llm: ChatOpenAI;
  
  constructor() {
    this.llm = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0.3,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
  }
  
  get isAvailable(): boolean {
    return !!process.env.OPENAI_API_KEY;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    // Check for inappropriate content first
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    const prompt = this.createPrompt(question, answer, category);
    const response = await this.llm.invoke(prompt);
    
    // Parse JSON response
    const jsonMatch = response.content.toString().match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid response format');
    
    const feedback = JSON.parse(jsonMatch[0]);
    return FeedbackSchema.parse(feedback);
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
  private client: Anthropic;
  
  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
  
  get isAvailable(): boolean {
    return !!process.env.ANTHROPIC_API_KEY;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    const prompt = this.createPrompt(question, answer, category);
    
    const response = await this.client.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });
    
    const content = response.content[0];
    if (content.type !== 'text') throw new Error('Unexpected response type');
    
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid response format');
    
    const feedback = JSON.parse(jsonMatch[0]);
    return FeedbackSchema.parse(feedback);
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
  private client: GoogleGenerativeAI;
  
  constructor() {
    this.client = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');
  }
  
  get isAvailable(): boolean {
    return !!process.env.GOOGLE_API_KEY;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    const model = this.client.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = this.createPrompt(question, answer, category);
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid response format');
    
    const feedback = JSON.parse(jsonMatch[0]);
    return FeedbackSchema.parse(feedback);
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
  private client: Groq;
  
  constructor() {
    this.client = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  
  get isAvailable(): boolean {
    return !!process.env.GROQ_API_KEY;
  }
  
  async analyze(question: string, answer: string, category: string): Promise<FeedbackType> {
    if (detectInappropriateContent(answer)) {
      return generateInappropriateFeedback();
    }
    
    const prompt = this.createPrompt(question, answer, category);
    
    const response = await this.client.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3-8b-8192',
      temperature: 0.3,
      max_tokens: 1000,
    });
    
    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('No response content');
    
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid response format');
    
    const feedback = JSON.parse(jsonMatch[0]);
    return FeedbackSchema.parse(feedback);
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
      new OpenAIProvider(),
      new AnthropicProvider(),
      new GeminiProvider(),
      new GroqProvider(),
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
