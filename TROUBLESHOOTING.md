# Troubleshooting OpenAI API Issues

This guide helps you resolve common OpenAI API issues when using HireSense.

## 🚨 Quota Exceeded Error

**Error Message:** "You exceeded your current quota, please check your plan and billing details"

### Immediate Solutions

1. **Enable Demo Mode (Quick Fix)**
   ```bash
   # In your .env.local file, change:
   NEXT_PUBLIC_DEMO_MODE=true
   ```
   Then restart your development server:
   ```bash
   npm run dev
   ```

2. **Check Your OpenAI Account**
   - Visit https://platform.openai.com/account/billing
   - Check your current usage and limits
   - View your available credits

### Understanding OpenAI Pricing

- **Free Tier**: New accounts get $5-18 in free credits
- **GPT-4o-mini**: ~$0.00015 per 1K input tokens, ~$0.0006 per 1K output tokens
- **Typical Usage**: Each interview analysis costs ~$0.001-0.01

### Long-term Solutions

#### Option 1: Add Payment Method
1. Go to https://platform.openai.com/account/billing
2. Click "Add payment method"
3. Add your credit card details
4. Set usage limits to control costs

#### Option 2: Monitor Usage
1. Check usage regularly at https://platform.openai.com/usage
2. Set up billing alerts
3. Use demo mode for testing/development

#### Option 3: Optimize Usage
- Use demo mode during development
- Only use real API for production testing
- Consider batching requests if building advanced features

## 🔑 Invalid API Key Error

**Error Message:** "Invalid OpenAI API key"

### Solutions

1. **Verify Your API Key**
   - Go to https://platform.openai.com/api-keys
   - Check if your key is active
   - Generate a new key if needed

2. **Check Environment File**
   ```bash
   # In .env.local, ensure format is correct:
   OPENAI_API_KEY=sk-your-actual-key-here
   # No quotes, no spaces around the equals sign
   ```

3. **Restart Development Server**
   ```bash
   npm run dev
   ```

## ⏱️ Rate Limit Error

**Error Message:** "Rate limit exceeded"

### Solutions

1. **Wait and Retry**
   - Free tier: 3 requests per minute
   - Paid tier: Higher limits based on usage tier

2. **Check Your Tier**
   - Visit https://platform.openai.com/account/limits
   - Upgrade if you need higher limits

## 🛠️ General Debugging Steps

### 1. Check Environment Variables
```bash
# Verify your .env.local file contains:
OPENAI_API_KEY=sk-your-key-here
NEXT_PUBLIC_DEMO_MODE=false
```

### 2. Test API Key
```bash
# Test your API key with curl:
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

### 3. Check Console Logs
- Open browser developer tools (F12)
- Check Console and Network tabs for errors
- Look for specific error messages

### 4. Restart Everything
```bash
# Stop the development server (Ctrl+C)
# Then restart:
npm run dev
```

## 💡 Demo Mode Features

When `NEXT_PUBLIC_DEMO_MODE=true`, HireSense provides:
- ✅ Simulated AI feedback based on answer analysis
- ✅ Scoring system (1-10)
- ✅ Strengths, weaknesses, and suggestions
- ✅ No API costs or rate limits
- ✅ Instant responses

Demo mode is perfect for:
- Testing the application
- Demonstrating features
- Development and learning

## 📊 Cost Management Tips

1. **Development vs Production**
   - Use demo mode for development
   - Use real API for user testing
   - Monitor usage closely

2. **Set Spending Limits**
   - Hard limit: $10/month for small projects
   - Soft limit: $5/month with alerts
   - Adjust based on usage patterns

3. **Optimize Prompts**
   - Shorter prompts = lower costs
   - Cache common responses
   - Consider local alternatives for development

## 🆘 Still Having Issues?

1. **Check OpenAI Status**
   - Visit https://status.openai.com/
   - Check for ongoing outages

2. **OpenAI Community**
   - Post on https://community.openai.com/
   - Search for similar issues

3. **Enable Demo Mode**
   - Set `NEXT_PUBLIC_DEMO_MODE=true`
   - Continue development without API costs

4. **Contact Support**
   - For billing issues: OpenAI support
   - For app issues: Create a GitHub issue

Remember: Demo mode provides a fully functional experience while you resolve API issues!
