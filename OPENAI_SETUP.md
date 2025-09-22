# Setting Up Your OpenAI API Key

To use HireSense, you'll need an OpenAI API key. Here's how to get one:

## Step 1: Create an OpenAI Account

1. Go to https://platform.openai.com/
2. Click "Sign up" if you don't have an account, or "Log in" if you do
3. Complete the registration process

## Step 2: Get Your API Key

1. Once logged in, navigate to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Give your key a name (e.g., "HireSense Development")
4. Copy the generated API key (it starts with "sk-")

⚠️ **Important**: Keep your API key secure and never share it publicly!

## Step 3: Add the Key to Your Environment

1. Open the `.env.local` file in your HireSense project
2. Replace `your_openai_api_key_here` with your actual API key:
   ```
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```
3. Save the file

## Step 4: Restart the Development Server

After adding your API key, restart the development server:

```bash
npm run dev
```

## API Usage and Costs

- OpenAI charges based on tokens used
- GPT-4o-mini (used in this project) is very cost-effective
- Typical interview feedback costs ~$0.001-0.01 per analysis
- New accounts usually get $5-18 in free credits

## Troubleshooting

### "Invalid API Key" Error
- Double-check that your API key is correct
- Ensure there are no extra spaces in the `.env.local` file
- Make sure you've restarted the development server

### "Rate Limit" Error
- You may have exceeded your usage limits
- Check your usage at https://platform.openai.com/usage
- Consider upgrading your plan if needed

### "Insufficient Quota" Error
- Your free credits may have been exhausted
- Add a payment method to your OpenAI account
- Set usage limits to control costs

## Security Best Practices

1. **Never commit your API key to version control**
   - The `.env.local` file is already in `.gitignore`
   
2. **Use environment variables in production**
   - Set `OPENAI_API_KEY` in your deployment platform
   
3. **Monitor your usage regularly**
   - Check https://platform.openai.com/usage
   
4. **Set spending limits**
   - Configure alerts and hard limits in your OpenAI dashboard

## Need Help?

- OpenAI Documentation: https://platform.openai.com/docs
- OpenAI Community: https://community.openai.com/
- Project Issues: Create an issue in this repository
