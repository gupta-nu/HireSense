#!/bin/bash

# HireSense Groq Integration Test
echo "🚀 Testing Groq Integration for HireSense"
echo "========================================="

# Check if GROQ_API_KEY is set
if [ -z "$GROQ_API_KEY" ]; then
    echo "❌ GROQ_API_KEY not found in environment"
    echo "📝 Please add your Groq API key to .env.local:"
    echo "   GROQ_API_KEY=your_actual_groq_key_here"
    echo ""
    echo "🔗 Get your free Groq API key at: https://console.groq.com/keys"
    exit 1
fi

echo "✅ GROQ_API_KEY found"
echo "🔄 Starting development server..."

# Start the dev server in background
npm run dev &
DEV_PID=$!

# Wait for server to start
sleep 5

echo "🧪 Testing Groq API with interview question..."

# Test with a normal question
RESPONSE=$(curl -s -X POST http://localhost:3001/api/interview/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Tell me about yourself.",
    "answer": "I am a software developer with 3 years of experience in React and Node.js. I enjoy solving complex problems and working in team environments.",
    "category": "general"
  }')

echo "📋 API Response:"
echo "$RESPONSE" | jq . 2>/dev/null || echo "$RESPONSE"

# Test with inappropriate content to verify moderation
echo ""
echo "🛡️ Testing content moderation..."
MODERATION_RESPONSE=$(curl -s -X POST http://localhost:3001/api/interview/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "question": "How do you handle stress?",
    "answer": "ur mama",
    "category": "behavioral"
  }')

echo "📋 Moderation Response:"
echo "$MODERATION_RESPONSE" | jq . 2>/dev/null || echo "$MODERATION_RESPONSE"

# Cleanup
kill $DEV_PID 2>/dev/null

echo ""
echo "✅ Test completed! Check the responses above."
echo "If you see proper JSON responses, Groq integration is working!"
