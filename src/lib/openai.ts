import { ChatOpenAI } from '@langchain/openai';
import { StructuredOutputParser } from 'langchain/output_parsers';
import { PromptTemplate } from '@langchain/core/prompts';
import { FeedbackSchema } from './interview-utils';

// Initialize OpenAI model
export const llm = new ChatOpenAI({
  modelName: 'gpt-4o-mini', // Using the more cost-effective model
  temperature: 0.3, // Lower temperature for more consistent feedback
  openAIApiKey: process.env.OPENAI_API_KEY,
});

// Create structured output parser
export const feedbackParser = StructuredOutputParser.fromZodSchema(FeedbackSchema);

// Interview feedback prompt template
export const INTERVIEW_PROMPT = PromptTemplate.fromTemplate(`
You are an experienced HR interviewer and career coach. Your task is to analyze a candidate's interview answer and provide constructive feedback.

Interview Question: {question}
Candidate's Answer: {answer}
Question Category: {category}

Please evaluate this answer and provide detailed feedback. Consider the following aspects:
- Clarity and structure of the response
- Relevance to the question asked
- Use of specific examples and details
- Communication skills demonstrated
- Technical accuracy (if applicable)
- Professional demeanor and confidence

Provide your feedback in the following structured format:

{format_instructions}

Be constructive and specific in your feedback. Focus on actionable suggestions that will help the candidate improve.
`);

// Get format instructions from the parser
export const getFormatInstructions = () => feedbackParser.getFormatInstructions();

// Main function to analyze interview answers
export async function analyzeInterviewAnswer(
  question: string,
  answer: string,
  category: string = 'general'
) {
  try {
    // Format the prompt with the input data
    const formattedPrompt = await INTERVIEW_PROMPT.format({
      question,
      answer,
      category,
      format_instructions: feedbackParser.getFormatInstructions(),
    });

    // Get response from LLM
    const response = await llm.invoke(formattedPrompt);
    
    // Parse the structured output
    const feedback = await feedbackParser.parse(response.content as string);
    
    return feedback;
  } catch (error: any) {
    console.error('Error analyzing interview answer:', error);
    
    // Handle specific OpenAI errors
    if (error?.code === 'insufficient_quota' || error?.message?.includes('exceeded your current quota')) {
      throw new Error('QUOTA_EXCEEDED');
    }
    
    if (error?.code === 'invalid_api_key' || error?.message?.includes('invalid API key')) {
      throw new Error('INVALID_API_KEY');
    }
    
    if (error?.code === 'rate_limit_exceeded' || error?.status === 429) {
      throw new Error('RATE_LIMIT_EXCEEDED');
    }
    
    // Generic error
    throw new Error('ANALYSIS_FAILED');
  }
}
