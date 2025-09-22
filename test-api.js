// Simple test script to verify the API endpoint works
// Run with: node test-api.js

const testAPI = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/interview/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: "Tell me about yourself and your professional background.",
        answer: "I am a software developer with 3 years of experience working primarily with JavaScript and React. I've worked on several web applications, including an e-commerce platform and a project management tool. I'm passionate about creating user-friendly interfaces and writing clean, maintainable code. In my current role, I collaborate closely with designers and backend developers to deliver high-quality products.",
        category: "general"
      }),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ API Test Successful!');
      console.log('Score:', data.feedback.score);
      console.log('Strengths:', data.feedback.strengths);
      console.log('Weaknesses:', data.feedback.weaknesses);
      console.log('Suggestions:', data.feedback.suggestions);
      console.log('Overall Feedback:', data.feedback.overallFeedback);
    } else {
      console.log('❌ API Test Failed:', data.error);
    }
  } catch (error) {
    console.log('❌ API Test Error:', error.message);
  }
};

// Only run if this file is executed directly
if (typeof window === 'undefined') {
  testAPI();
}

export default testAPI;
