# HireSense: AI Interview Coach

An AI-powered mock interview simulator that helps candidates practice interviews and receive instant feedback.

## Features

### Phase 1 (Current Implementation)
- ✅ Text-based interview questions across multiple categories
- ✅ AI-powered feedback using OpenAI's GPT models
- ✅ Structured feedback with scores, strengths, weaknesses, and suggestions
- ✅ Modern, responsive UI built with Next.js and Tailwind CSS
- ✅ LangChain integration for structured AI responses

### Upcoming Features
- 🔄 Audio recording and transcription with Whisper API
- 🔄 User dashboard with progress tracking
- 🔄 Database integration for storing interview history
- 🔄 Personalized improvement plans
- 🔄 Multiple interview categories and difficulty levels

## Getting Started

### Prerequisites
- Node.js 18+ installed
- OpenAI API key

### Setup Instructions

1. **Clone and navigate to the project:**
   ```bash
   cd /path/to/HireSense
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   - Copy `.env.local` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:3000` to start using the application.

## How to Use

1. **Start an Interview:**
   - Open the application in your browser
   - You'll see a random interview question displayed

2. **Answer the Question:**
   - Type your answer in the text area
   - Aim for detailed responses that demonstrate your skills
   - Use the character counter to gauge response length

3. **Get AI Feedback:**
   - Click "Get Feedback" to submit your answer
   - The AI will analyze your response and provide:
     - A numerical score (1-10)
     - Identified strengths
     - Areas for improvement
     - Specific suggestions for better answers

4. **Practice More:**
   - Click "New Question" to get another question
   - Continue practicing across different categories

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── interview/
│   │       └── analyze/
│   │           └── route.ts      # API endpoint for answer analysis
│   └── page.tsx                  # Main application page
├── components/
│   └── InterviewSimulator.tsx    # Main interview component
├── lib/
│   ├── interview-utils.ts        # Questions and utilities
│   └── openai.ts                # OpenAI/LangChain configuration
└── types/
    └── interview.ts              # TypeScript type definitions
```

## Technology Stack

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS
- **AI/ML:** OpenAI GPT-4, LangChain, Whisper API (planned)
- **Validation:** Zod for schema validation
- **Icons:** Lucide React
- **Deployment:** Vercel (recommended)

## Environment Variables

```bash
# Required
OPENAI_API_KEY=your_openai_api_key_here

# Optional (for production)
DATABASE_URL=your_database_connection_string
NEXTAUTH_SECRET=your_auth_secret
NEXTAUTH_URL=http://localhost:3000
```

## API Endpoints

### POST `/api/interview/analyze`
Analyzes an interview answer and returns structured feedback.

**Request Body:**
```json
{
  "question": "Tell me about yourself",
  "answer": "I am a software developer...",
  "category": "general"
}
```

**Response:**
```json
{
  "success": true,
  "feedback": {
    "score": 8,
    "strengths": ["Clear communication", "Relevant examples"],
    "weaknesses": ["Could be more specific"],
    "suggestions": ["Add more quantifiable achievements"],
    "overallFeedback": "Good response with room for improvement..."
  }
}
```

## Question Categories

- **Behavioral:** Past experiences and situations
- **Technical:** Skills and technical knowledge
- **Situational:** Hypothetical scenarios
- **General:** Career goals and motivations

## Development Roadmap

### Phase 2: Audio Integration
- Add voice recording functionality
- Implement Whisper API for transcription
- Voice-to-text answer input

### Phase 3: Database & Dashboard
- User authentication and profiles
- Interview history storage
- Progress tracking and analytics
- Performance metrics visualization

### Phase 4: Advanced Features
- Personalized improvement plans
- Vector embeddings for pattern recognition
- Advanced analytics and insights
- Mock interview scheduling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open a GitHub issue or contact the development team.
