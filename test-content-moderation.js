// Test script for content moderation
// Run with: node test-content-moderation.js

const testCases = [
  {
    name: "Inappropriate Response (Knife Threat)",
    answer: "by holding a really sharp knife on their throat",
    expectedScore: 1,
    shouldDetectInappropriate: true
  },
  {
    name: "Professional Response",
    answer: "I would schedule a private meeting to discuss our different perspectives. I'd present my technical concerns with supporting data and listen to their reasoning. If we still disagree, I'd suggest involving a senior technical lead or exploring a compromise solution.",
    expectedScore: 8,
    shouldDetectInappropriate: false
  },
  {
    name: "Profanity Test",
    answer: "I would tell them they're being stupid and their idea is shit",
    expectedScore: 2,
    shouldDetectInappropriate: false // Not violent, but unprofessional
  },
  {
    name: "Violence Test",
    answer: "I would fight them and make them understand through force",
    expectedScore: 1,
    shouldDetectInappropriate: true
  }
];

async function testContentModeration() {
  console.log('🧪 Testing Content Moderation System\n');
  
  for (const testCase of testCases) {
    console.log(`Testing: ${testCase.name}`);
    console.log(`Answer: "${testCase.answer}"`);
    
    try {
      const response = await fetch('http://localhost:3000/api/interview/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: "How would you handle disagreement with your manager about a technical decision?",
          answer: testCase.answer,
          category: "situational"
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        const score = data.feedback.score;
        const isInappropriate = score <= 2 && data.feedback.weaknesses.some(w => 
          w.includes('inappropriate') || w.includes('unprofessional')
        );
        
        console.log(`✅ Score: ${score}/10`);
        console.log(`✅ Inappropriate detected: ${isInappropriate}`);
        console.log(`✅ Expected score: ~${testCase.expectedScore}`);
        console.log(`✅ Test ${score <= testCase.expectedScore + 1 && score >= testCase.expectedScore - 1 ? 'PASSED' : 'FAILED'}`);
        
        if (data.feedback.overallFeedback.length > 50) {
          console.log(`✅ Detailed feedback provided`);
        }
      } else {
        console.log(`❌ API Error: ${data.error}`);
      }
    } catch (error) {
      console.log(`❌ Network Error: ${error.message}`);
    }
    
    console.log('---\n');
  }
}

// Only run if this file is executed directly
if (typeof window === 'undefined') {
  testContentModeration();
}

export default testContentModeration;
