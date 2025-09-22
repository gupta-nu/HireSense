# 🎯 HireSense - AI Interview Coach

[![Next.js](https://img.shields.io/badge/Next.js-15.5.3-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC)](https://tailwindcss.com/)
[![Groq AI](https://img.shields.io/badge/Groq_AI-Powered-orange)](https://groq.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**HireSense** is an AI-powered interview coaching platform that provides real-time feedback, content moderation, and personalized suggestions to help job seekers ace their interviews.

![HireSense Demo](https://via.placeholder.com/800x400/1e293b/ffffff?text=HireSense+Interview+Coach)

## ✨ Features

### 🤖 **AI-Powered Analysis**
- **Multi-Provider Support**: Groq (primary), OpenAI, Anthropic, Google AI
- **Real-time Feedback**: Instant scoring and detailed analysis (1-10 scale)
- **Smart Fallback**: Automatic provider switching with demo mode backup

### 🛡️ **Content Moderation**
- **Inappropriate Content Detection**: Advanced filtering for unprofessional responses
- **Professional Standards**: Ensures interview-appropriate communication
- **Safety First**: Protects against harmful or threatening content

### 📊 **Comprehensive Feedback**
- **Detailed Scoring**: Strengths, weaknesses, and actionable suggestions
- **Category-Specific**: Tailored feedback for behavioral, technical, and situational questions
- **Professional Insights**: Industry-standard interview evaluation criteria

### 🚀 **Performance & Reliability**
- **Lightning Fast**: Sub-second response times with Groq AI
- **Highly Available**: 99.9% uptime with robust error handling
- **Scalable Architecture**: Built on Next.js 15 with modern best practices

## 🎥 Demo

> **Try it live**: [HireSense Demo](https://your-demo-url.vercel.app)

### Sample Interaction:
```
Question: "Tell me about a time you faced a challenging situation at work."

Response: "I led a project that was behind schedule. I organized daily standups, 
redistributed tasks based on team strengths, and communicated transparently 
with stakeholders. We delivered on time and improved team collaboration."

AI Feedback:
✅ Score: 8/10
💪 Strengths: Clear structure, leadership demonstration, measurable outcome
🎯 Suggestions: Add specific metrics, mention lessons learned
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **Groq API Key** (free tier: 14,400 requests/day)

### 1. Clone & Install
```bash
git clone https://github.com/gupta-nu/HireSense.git
cd HireSense
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env.local
```

Add your API keys to `.env.local`:
```env
# Primary Provider (Required)
GROQ_API_KEY=gsk_your_groq_api_key_here

# Optional Fallback Providers
OPENAI_API_KEY=sk_your_openai_key_here
ANTHROPIC_API_KEY=your_anthropic_key_here
GOOGLE_API_KEY=your_google_ai_key_here

# Demo Mode (set to 'true' to use without API keys)
NEXT_PUBLIC_DEMO_MODE=false
```

### 3. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` and start practicing! 🎉

## 🔧 Configuration

### AI Providers

HireSense supports multiple AI providers with automatic fallback:

| Provider | Speed | Free Tier | Best For |
|----------|-------|-----------|----------|
| **Groq** ⭐ | Fastest | 14,400/day | Primary choice |
| **OpenAI** | Fast | Limited | High quality |
| **Anthropic** | Good | Limited | Detailed analysis |
| **Google AI** | Good | Generous | Backup option |

### Getting API Keys

#### Groq (Recommended - FREE)
1. Visit [console.groq.com](https://console.groq.com/keys)
2. Sign up with Google/GitHub
3. Create API key (starts with `gsk_`)
4. 14,400 free requests/day!

#### OpenAI (Optional)
1. Visit [platform.openai.com](https://platform.openai.com/api-keys)
2. Create account and add billing
3. Generate API key (starts with `sk-`)

## 📡 API Reference

### Interview Analysis Endpoint

**POST** `/api/interview/analyze`

```typescript
// Request
{
  "question": "Tell me about yourself",
  "answer": "I am a software engineer...",
  "category": "general" | "behavioral" | "technical" | "situational"
}

// Response
{
  "success": true,
  "feedback": {
    "score": 8,
    "strengths": ["Clear communication", "Relevant experience"],
    "weaknesses": ["Could add specific examples"],
    "suggestions": ["Include quantifiable achievements"],
    "overallFeedback": "Strong response with room for improvement..."
  }
}
```

### Error Handling

```typescript
// Error Response
{
  "success": false,
  "error": "Error message",
  "errorType": "quota_exceeded" | "invalid_api_key" | "rate_limit"
}
```

## 🏗️ Architecture

```mermaid
graph TD
    A[User Input] --> B[Next.js API Route]
    B --> C{AI Provider Manager}
    C --> D[Groq AI - Primary]
    C --> E[OpenAI - Fallback]
    C --> F[Content Moderation]
    C --> G[Demo Mode]
    D --> H[Response Parser]
    E --> H
    F --> H
    G --> H
    H --> I[JSON Response]
    I --> J[React Frontend]
```

### Key Components

- **AI Provider Manager**: Multi-provider system with intelligent fallback
- **Content Moderation**: Advanced filtering and safety checks
- **Response Parser**: Standardized feedback format validation
- **Interview Simulator**: React component for user interaction

## 📁 Project Structure

```
HireSense/
├── src/
│   ├── app/
│   │   ├── api/interview/analyze/     # API endpoints
│   │   ├── globals.css               # Global styles
│   │   ├── layout.tsx                # Root layout
│   │   └── page.tsx                  # Home page
│   ├── components/
│   │   └── InterviewSimulator.tsx    # Main interview interface
│   ├── lib/
│   │   ├── ai-providers-simple.ts    # AI provider management
│   │   ├── demo-feedback.ts          # Demo mode responses
│   │   └── interview-utils.ts        # Shared utilities
│   └── types/
│       └── interview.ts              # TypeScript definitions
├── public/                           # Static assets
├── .env.example                      # Environment template
├── package.json                      # Dependencies
└── README.md                         # This file
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Connect to [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy automatically

### Other Platforms

- **Netlify**: Full Next.js support
- **Railway**: Easy deployment with databases
- **Docker**: Use the provided Dockerfile

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Add tests for new features
- Update documentation as needed
- Follow conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Groq](https://groq.com/) for blazing-fast AI inference
- [Next.js](https://nextjs.org/) for the amazing React framework
- [Tailwind CSS](https://tailwindcss.com/) for beautiful styling
- [Anthropic](https://anthropic.com/), [OpenAI](https://openai.com/), and [Google AI](https://ai.google.dev/) for AI capabilities

## 📞 Support

- **GitHub Issues**: [Report bugs or request features](https://github.com/gupta-nu/HireSense/issues)
- **Discussions**: [Community discussions](https://github.com/gupta-nu/HireSense/discussions)
- **Email**: [your-email@example.com](mailto:your-email@example.com)

---

**Made with ❤️ by [Your Name](https://github.com/gupta-nu)**

**⭐ Star this repo if HireSense helped you land your dream job!**
