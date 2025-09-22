import { FeedbackType } from './interview-utils';

// Content moderation keywords for inappropriate responses
const INAPPROPRIATE_KEYWORDS = [
  'knife', 'kill', 'murder', 'violence', 'threat', 'harm', 'hurt', 'attack', 'weapon',
  'stab', 'shoot', 'fight', 'punch', 'hit', 'beat', 'slap', 'kick', 'throat', 'blood',
  'death', 'die', 'torture', 'abuse', 'assault', 'criminal', 'illegal', 'stupid', 'idiot',
  'hate', 'revenge', 'destroy', 'ruin', 'sabotage', 'fire', 'fired', 'quit', 'resign',
  'mama', 'ur mama', 'your mama', 'motherfucker', 'motherf', 'cukere', 'fuck', 'shit', 
  'damn', 'hell', 'bitch', 'asshole', 'wtf', 'tbh', 'waaa', 'wowo', 'dingdong', 
  'ding dong', 'lalala', 'cha cha', 'voo', 'rock your body', 'come come on', 
  'show me how', 'lesgoo', 'lets go'
];

// Profanity and inappropriate language
const PROFANITY_KEYWORDS = [
  'damn', 'hell', 'crap', 'shit', 'fuck', 'bitch', 'asshole', 'bastard'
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

// Check for profanity
function detectProfanity(answer: string): boolean {
  const lowerAnswer = answer.toLowerCase();
  return PROFANITY_KEYWORDS.some(keyword => lowerAnswer.includes(keyword));
}

// Generate feedback for inappropriate content
function generateInappropriateFeedback(): FeedbackType {
  return {
    score: 1,
    strengths: [],
    weaknesses: [
      "Response contains inappropriate or unprofessional content",
      "Answer suggests violence or threatening behavior",
      "Content is completely unsuitable for a professional interview setting",
      "Response demonstrates poor judgment and lack of professionalism"
    ],
    suggestions: [
      "Provide a professional, constructive response focused on communication and collaboration",
      "Consider conflict resolution strategies like scheduling a private meeting to discuss concerns",
      "Think about presenting data or alternative solutions to support your technical position",
      "Research best practices for workplace disagreement resolution and professional communication",
      "Practice responses that show maturity, respect, and problem-solving skills"
    ],
    overallFeedback: "This response is completely inappropriate and concerning for a professional interview. Interview answers should NEVER reference violence, threats, or harmful behavior. Employers expect candidates to handle workplace disagreements through proper communication channels, respectful dialogue, and collaborative problem-solving. Please provide a professional response that demonstrates your ability to handle conflicts maturely and constructively."
  };
}

// Generate feedback for profanity
function generateProfanityFeedback(): FeedbackType {
  return {
    score: 2,
    strengths: [],
    weaknesses: [
      "Response contains unprofessional language",
      "Use of inappropriate language in interview setting",
      "Language choice does not demonstrate professional communication skills"
    ],
    suggestions: [
      "Use professional, respectful language appropriate for workplace settings",
      "Practice articulating frustrations or challenges using constructive vocabulary",
      "Consider how your language choices reflect your professionalism to potential employers"
    ],
    overallFeedback: "This response contains language that is inappropriate for professional interviews. While the underlying message may have merit, the use of unprofessional language significantly detracts from your credibility as a candidate. Employers expect professional communication at all times during the interview process."
  };
}

// Demo feedback generator that works without OpenAI API
export function generateDemoFeedback(question: string, answer: string, category: string): FeedbackType {
  // First check for inappropriate content
  if (detectInappropriateContent(answer)) {
    return generateInappropriateFeedback();
  }
  
  // Check for profanity
  if (detectProfanity(answer)) {
    return generateProfanityFeedback();
  }
  
  const answerLength = answer.trim().split(' ').length;
  const hasSpecificExamples = /example|instance|situation|time|project|experience|when|during/i.test(answer);
  const hasNumbers = /\d+|percent|%|million|thousand|increase|decrease|improved|reduced/i.test(answer);
  const hasActionWords = /led|managed|created|developed|implemented|solved|achieved|delivered/i.test(answer);
  const hasCollaboration = /team|collaborate|together|discuss|communicate|meet|talk|listen/i.test(answer);
  
  // Calculate demo score based on answer characteristics
  let score = 3; // Base score
  
  if (answerLength > 30) score += 1;
  if (answerLength > 60) score += 1;
  if (answerLength > 100) score += 1;
  if (hasSpecificExamples) score += 1;
  if (hasNumbers) score += 1;
  if (hasActionWords) score += 1;
  if (hasCollaboration) score += 1;
  
  // Bonus for good structure
  if (answer.includes('because') || answer.includes('therefore') || answer.includes('however')) score += 1;
  
  // Cap at 10
  score = Math.min(score, 10);
  
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const suggestions: string[] = [];
  
  // Generate feedback based on answer analysis
  if (answerLength > 75) {
    strengths.push("Provided a detailed and comprehensive response");
  } else if (answerLength > 30) {
    strengths.push("Gave a reasonably detailed answer");
  } else {
    weaknesses.push("Answer is too brief and lacks sufficient detail");
    suggestions.push("Expand your response to 100-150 words to fully demonstrate your capabilities");
  }
  
  if (hasSpecificExamples) {
    strengths.push("Used specific examples to illustrate points effectively");
  } else {
    weaknesses.push("Lacks specific examples or concrete situations");
    suggestions.push("Include specific examples from your experience to make your answer more compelling and credible");
  }
  
  if (hasNumbers) {
    strengths.push("Included quantifiable achievements and metrics");
  } else if (category === 'technical' || category === 'situational') {
    suggestions.push("Consider adding measurable outcomes or achievements when relevant");
  }
  
  if (hasActionWords) {
    strengths.push("Demonstrated proactive approach and leadership qualities");
  }
  
  if (hasCollaboration) {
    strengths.push("Showed understanding of teamwork and communication");
  } else if (question.toLowerCase().includes('disagreement') || question.toLowerCase().includes('conflict')) {
    weaknesses.push("Missed opportunity to demonstrate collaboration and communication skills");
    suggestions.push("Emphasize how you would work together to find solutions and maintain professional relationships");
  }
  
  // Category-specific feedback
  if (category === 'behavioral') {
    if (answer.toLowerCase().includes('situation') && answer.toLowerCase().includes('action')) {
      strengths.push("Demonstrated good understanding of behavioral interview structure");
    } else {
      suggestions.push("Use the STAR method (Situation, Task, Action, Result) for behavioral questions");
    }
  }
  
  if (category === 'technical') {
    if (answer.includes('because') || answer.includes('advantage') || answer.includes('benefit')) {
      strengths.push("Explained reasoning behind technical choices");
    } else {
      suggestions.push("Explain not just what you know, but why it's important or beneficial");
    }
  }
  
  if (category === 'situational') {
    if (hasCollaboration) {
      strengths.push("Showed professional approach to workplace situations");
    } else {
      weaknesses.push("Could better demonstrate professional communication and collaboration skills");
      suggestions.push("Focus on constructive approaches that build relationships and solve problems");
    }
  }
  
  // Default strengths if none identified
  if (strengths.length === 0) {
    strengths.push("Attempted to provide a response to the question");
  }
  
  // Default suggestions if none provided
  if (suggestions.length === 0) {
    suggestions.push("Continue practicing to build confidence and clarity in your responses");
  }
  
  const overallFeedback = generateOverallFeedback(score, category, answerLength, hasSpecificExamples, hasCollaboration);
  
  return {
    score,
    strengths,
    weaknesses,
    suggestions,
    overallFeedback
  };
}

function generateOverallFeedback(
  score: number, 
  category: string, 
  wordCount: number, 
  hasExamples: boolean,
  hasCollaboration: boolean
): string {
  const performance = score >= 8 ? 'excellent' : score >= 6 ? 'good' : score >= 4 ? 'developing' : 'needs significant improvement';
  
  let feedback = `This is a ${performance} response to this ${category} interview question. `;
  
  if (score >= 8) {
    feedback += "You've demonstrated clear communication skills, provided relevant details, and shown professional judgment. ";
  } else if (score >= 6) {
    feedback += "You're on the right track with your response, showing some good elements, though there's room for improvement. ";
  } else if (score >= 4) {
    feedback += "This response shows effort but needs development to meet professional interview standards. ";
  } else {
    feedback += "This response requires significant improvement to be suitable for professional interviews. ";
  }
  
  if (wordCount < 30) {
    feedback += "Your answer is too brief - aim for 100-150 words to provide sufficient depth. ";
  } else if (wordCount < 60) {
    feedback += "Consider expanding your answer to provide more context and detail. ";
  }
  
  if (!hasExamples && (category === 'behavioral' || category === 'situational')) {
    feedback += "Specific examples greatly strengthen responses to these types of questions. ";
  }
  
  if (!hasCollaboration && (category === 'situational' || category === 'behavioral')) {
    feedback += "Don't forget to highlight your communication and collaboration skills. ";
  }
  
  feedback += "Keep practicing to build confidence and refine your interview skills!";
  
  return feedback;
}
