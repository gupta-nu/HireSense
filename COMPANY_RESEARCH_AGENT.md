# Company Research Agent Feature

## Overview
The HireSense Company Research Agent is an intelligent feature that helps candidates prepare for specific companies and positions by providing tailored interview questions, company insights, and preparation strategies.

## Key Features

### 1. Company & Position Research
- **Input**: Company name and position title
- **Output**: Comprehensive research including:
  - Company profile (industry, size, culture, values)
  - Position details (requirements, responsibilities, skills)
  - Recent company news and developments
  - Tech stack information (when applicable)

### 2. Tailored Interview Questions
- **Behavioral Questions**: Based on company culture and values
- **Technical Questions**: Aligned with position requirements
- **Company-Specific Questions**: About the company's mission, values, and recent news
- **Situational Questions**: Role-specific scenarios

### 3. Interview Process Intelligence
- **Interview Rounds**: Typical interview structure for the company
- **Focus Areas**: What the company prioritizes in interviews
- **Average Duration**: Expected timeline for the interview process

### 4. Smart Preparation Tips
- **Research Areas**: What to study about the company
- **Key Topics**: Technical or domain knowledge to focus on
- **Common Pitfalls**: What to avoid during interviews
- **Success Factors**: What helps candidates succeed

### 5. Custom Practice Integration
- **Seamless Transition**: Direct integration with the Interview Simulator
- **Personalized Questions**: Practice with company-specific questions
- **Contextual Feedback**: AI feedback considers company culture and values

## How It Works

### Step 1: Research Request
```typescript
// API endpoint: /api/research/company
{
  "company": "Google",
  "position": "Software Engineer"
}
```

### Step 2: Data Generation
The system combines:
- **Static Knowledge Base**: Pre-built company and position data
- **Dynamic Analysis**: Question generation based on company profile
- **Industry Standards**: Common interview practices and expectations

### Step 3: Custom Practice Session
- Questions are stored in localStorage
- Interview Simulator switches to "custom mode"
- Progress tracking includes company-specific context

## Supported Companies (Built-in Profiles)
- **Google**: Complete profile with Googleyness, technical focus, and culture
- **Microsoft**: Growth mindset culture, Azure focus, inclusive values
- **Apple**: Design excellence, privacy focus, hardware-software integration
- **Generic Fallback**: For any other company with industry-standard practices

## Supported Positions
- **Software Engineer**: Algorithm focus, system design, coding practices
- **Product Manager**: Analytics, strategy, cross-functional leadership
- **Data Scientist**: Statistics, ML algorithms, business intelligence
- **Generic Fallback**: Professional skills and communication focus

## Technical Implementation

### Frontend Components
```typescript
// Main component
CompanyResearchAgent.tsx

// UI Components
- Tabs for organized information display
- Cards for company and position details
- Badges for skills, values, and technologies
- Forms for company/position input
```

### Backend API
```typescript
// Research endpoint
/src/app/api/research/company/route.ts

// Features:
- Company knowledge base lookup
- Position requirements mapping
- Dynamic question generation
- Interview process modeling
```

### Integration Points
```typescript
// Interview Simulator
- Custom mode detection via URL params
- localStorage for custom question storage
- Progress tracking with company context
- Feedback tailored to company values
```

## Usage Examples

### Example 1: Google Software Engineer
```javascript
// Input
{
  "company": "Google",
  "position": "Software Engineer"
}

// Generated Output
{
  "questions": {
    "behavioral": [
      "Tell me about a time when you had to work with a difficult team member...",
      "Describe a situation where you had to learn something completely new quickly..."
    ],
    "technical": [
      "Explain the difference between SQL and NoSQL databases.",
      "How would you design a cache invalidation strategy?"
    ],
    "companySpecific": [
      "Why do you want to work at Google?",
      "How do you align with our company values: Focus on user, Do the right thing, Fast is better than slow?"
    ]
  }
}
```

### Example 2: Microsoft Product Manager
```javascript
// Input
{
  "company": "Microsoft",
  "position": "Product Manager"
}

// Generated Output
{
  "interviewProcess": {
    "rounds": [
      "Recruiter Screening",
      "Technical Phone Interview", 
      "Onsite: 4-5 Interviews",
      "As Appropriate (AA) Interview",
      "Hiring Manager Decision"
    ],
    "focusAreas": ["Technical Skills", "Problem Solving", "Culture Fit", "Leadership"]
  }
}
```

## Future Enhancements

### 1. Real-time Web Scraping
- Live company news and updates
- Recent job posting analysis
- Glassdoor integration for interview insights

### 2. AI-Powered Research
- LLM-based company analysis
- Dynamic question generation
- Personalized preparation recommendations

### 3. Extended Company Database
- 500+ company profiles
- Industry-specific insights
- Startup vs. enterprise differentiation

### 4. Advanced Analytics
- Success rate tracking by company
- Question difficulty optimization
- Preparation time recommendations

## Getting Started

### 1. Access the Research Agent
```bash
# Navigate to the research page
http://localhost:3000/research
```

### 2. Enter Company and Position
- Company: "Google", "Microsoft", "Apple", or any company name
- Position: "Software Engineer", "Product Manager", "Data Scientist", or any role

### 3. Review Research Results
- Browse through all tabs: Overview, Questions, Process, Preparation
- Take notes on key insights and focus areas

### 4. Start Custom Practice
- Click "Start Custom Practice Session"
- Complete company-specific interview questions
- Receive tailored feedback based on company culture

### 5. Track Progress
- View analytics in the Progress Dashboard
- Monitor improvement in company-specific areas
- Prepare for multiple companies simultaneously

This feature transforms generic interview practice into targeted, company-specific preparation, significantly improving interview success rates.