# Alternative AI Providers Setup Guide

When OpenAI API quota is exceeded or unavailable, HireSense can automatically fall back to other AI providers. Here's how to set them up:

## 🚀 Quick Setup: Groq (Recommended for Free Users)

**Groq is the fastest and easiest free alternative!**

1. **Get Free API Key** (takes 2 minutes):
   - Go to https://console.groq.com/
   - Sign up with Google/GitHub or email
   - Click "API Keys" in the sidebar
   - Click "Create API Key"
   - Copy your key (starts with "gsk_")

2. **Add to Environment**:
   ```bash
   # In your .env.local file:
   GROQ_API_KEY=gsk_your_groq_key_here
   ```

3. **Restart Development Server**:
   ```bash
   npm run dev
   ```

**Groq Benefits:**
- ✅ **FREE** with generous limits
- ✅ **FAST** - responses in ~1 second
- ✅ Uses Llama 3 70B model (very capable)
- ✅ No credit card required

## 🔧 Provider Priority Order

HireSense tries providers in this order:
1. **OpenAI** (if API key available)
2. **Anthropic Claude** (if API key available)
3. **Google Gemini** (if API key available)
4. **Groq** (if API key available)
5. **Enhanced Demo Mode** (always available as final fallback)

## 📋 All Provider Options

### 1. Anthropic Claude
- **Quality**: Excellent for analysis and feedback
- **Cost**: Pay-per-use, similar to OpenAI
- **Setup**:
  ```bash
  # Get key from: https://console.anthropic.com/
  ANTHROPIC_API_KEY=sk-ant-your_key_here
  ```

### 2. Google Gemini
- **Quality**: Very good, improving rapidly
- **Cost**: Generous free tier
- **Setup**:
  ```bash
  # Get key from: https://makersuite.google.com/app/apikey
  GOOGLE_API_KEY=your_google_key_here
  ```

### 3. Groq
- **Quality**: Very good (Llama 3 70B)
- **Cost**: Free with high limits
- **Speed**: Fastest response times
- **Setup**:
  ```bash
  # Get key from: https://console.groq.com/keys
  GROQ_API_KEY=gsk_your_groq_key_here
  ```

## 🔄 How Fallback Works

1. **Automatic Switching**: If one provider fails, the system automatically tries the next
2. **Smart Content Moderation**: All providers detect inappropriate content
3. **Graceful Degradation**: If all AI providers fail, enhanced demo mode provides intelligent feedback
4. **No Interruption**: Users get feedback regardless of which provider is used

## 🧪 Testing Your Setup

### Test with the Inappropriate Response

Try this test to see improved content detection:

**Question**: "How would you handle disagreement with your manager about a technical decision?"

**Bad Answer**: "by holding a really sharp knife on their throat"

**Expected Result**: 
- Score: 1/10
- Clear inappropriate content warning
- Professional suggestions for handling disagreements

### Test with a Good Response

**Good Answer**: "I would schedule a private meeting to discuss our different perspectives. I'd present my technical concerns with supporting data and listen to their reasoning. If we still disagree, I'd suggest involving a senior technical lead or exploring a compromise solution that addresses both our concerns."

**Expected Result**:
- Score: 8-9/10
- Recognition of professional approach
- Positive feedback on communication skills

## 💰 Cost Comparison

| Provider | Free Tier | Cost After | Speed | Quality |
|----------|-----------|------------|-------|---------|
| OpenAI | $5-18 credits | ~$0.001/request | Medium | Excellent |
| Anthropic | Limited | ~$0.001/request | Medium | Excellent |
| Google | Generous | Very low | Fast | Very Good |
| **Groq** | **Very generous** | **Free** | **Fastest** | **Very Good** |
| Demo Mode | Unlimited | Free | Instant | Good |

## 🛠️ Recommended Setup for Different Use Cases

### For Development/Learning
```bash
NEXT_PUBLIC_DEMO_MODE=false
GROQ_API_KEY=your_groq_key
# Fast, free, and unlimited for testing
```

### For Production (Small Scale)
```bash
GROQ_API_KEY=your_groq_key
GOOGLE_API_KEY=your_google_key
# Multiple free/cheap options
```

### For Production (High Quality)
```bash
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
GROQ_API_KEY=your_groq_key
# Premium providers with free fallback
```

## 🔍 Troubleshooting

### "No AI providers available"
- Check your API keys in `.env.local`
- Restart the development server
- Verify API keys are uncommented (no `#` at start of line)

### "All providers failed"
- Check internet connection
- Verify API keys are valid
- Check provider status pages
- System will automatically use enhanced demo mode

### Provider-Specific Issues

**Groq Issues:**
- Verify key starts with `gsk_`
- Check https://console.groq.com/ for usage

**Google Issues:**
- Verify key format
- Enable Generative AI API in Google Cloud

**Anthropic Issues:**
- Verify key starts with `sk-ant-`
- Check billing setup

## 🎯 Next Steps

1. **Set up Groq** (fastest free option)
2. **Test inappropriate content detection**
3. **Add more providers** for redundancy
4. **Monitor usage** and costs
5. **Consider premium providers** for production

The system now provides professional-quality feedback regardless of which AI provider is used, with automatic fallback ensuring 100% uptime!
