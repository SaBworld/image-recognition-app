# Setup Guide - c4me (See For Me)

This guide will walk you through setting up c4me, your AI-powered visual assistant, from scratch.

## Step 1: Get API Keys

### Google Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

### ElevenLabs API Key

1. Visit [ElevenLabs](https://elevenlabs.io/)
2. Sign up or log in to your account
3. Navigate to your profile settings
4. Go to the API section
5. Copy your API key

### ElevenLabs Conversational Agent (REQUIRED)

The app uses ElevenLabs Conversational AI for natural, context-aware conversations!

**You must create and configure an agent:**

1. Visit [ElevenLabs Conversational AI](https://elevenlabs.io/conversational-ai)
2. Create a new agent or use an existing one
3. Configure the agent with a prompt like:
   ```
   You are a helpful image analysis assistant. When users ask questions about images,
   provide clear, concise answers based on the image context provided. Be friendly and
   conversational in your responses.
   ```
4. Copy the Agent ID from your agent's settings
5. Add it to your `.env.local` file (see Step 3 below)

**Note:** The Agent ID is now REQUIRED. The app will not work without it.

### fal.ai API Key

1. Visit [fal.ai](https://fal.ai/)
2. Sign up or log in
3. Go to your dashboard
4. Navigate to API keys section
5. Generate and copy your API key

## Step 2: Install Dependencies

```bash
cd image-recognition-app
npm install
```

## Step 3: Configure Environment Variables

1. Create `.env.local` file:

   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your API keys:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   ELEVENLABS_API_KEY=your_actual_elevenlabs_api_key
   ELEVENLABS_AGENT_ID=your_agent_id_here
   FAL_KEY=your_actual_fal_api_key
   ```

   **Important:** All API keys including `ELEVENLABS_AGENT_ID` are REQUIRED.

3. Save the file

## Step 4: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Step 5: Test the Application

1. **Upload an Image**:

   - Click "Choose Image" button
   - Select an image with clear objects

2. **Wait for Analysis**:

   - The app will analyze the image (2-5 seconds)

3. **Ask Questions**:
   - Try: "Describe it"
   - Try: "Where is the [object]?"
   - Try: "Show me the [object]"

## Step 6: Mobile Setup (Optional)

### For iOS:

**Prerequisites**:

- macOS with Xcode installed
- iOS device or simulator

**Steps**:

```bash
# Add iOS platform
npm run cap:add:ios

# Build and sync
npm run build
npm run cap:sync

# Open in Xcode
npm run cap:open:ios
```

Then build and run from Xcode.

### For Android:

**Prerequisites**:

- Android Studio installed
- Android device or emulator

**Steps**:

```bash
# Add Android platform
npm run cap:add:android

# Build and sync
npm run build
npm run cap:sync

# Open in Android Studio
npm run cap:open:android
```

Then build and run from Android Studio.

## Troubleshooting Setup

### Issue: API Key Not Working

**Solution**:

- Verify the API key is correct (no extra spaces)
- Check if the API key has proper permissions
- Ensure `.env.local` is in the root directory
- Restart the development server after adding keys

### Issue: Module Not Found Errors

**Solution**:

```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: Port Already in Use

**Solution**:

```bash
# Run on a different port
npm run dev -- -p 3001
```

### Issue: Camera Not Working in Browser

**Solution**:

- Use HTTPS or localhost (camera requires secure context)
- Grant camera permissions when prompted
- Try a different browser (Chrome recommended)

### Issue: Voice Input Not Working

**Solution**:

- Grant microphone permissions
- Use Chrome or Edge (Safari has limited support)
- Check browser console for errors
- Use manual text input as fallback

## Next Steps

- Read the [README.md](./README.md) for full documentation
- Review the code structure in the project
- Customize the UI in `app/page.tsx` and components
- Adjust API prompts in `lib/` files for different behaviors

## Support

If you encounter issues:

1. Check this troubleshooting guide
2. Review browser console for errors
3. Verify all API keys are valid
4. Ensure Node.js version is 18 or higher
