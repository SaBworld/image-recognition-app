# 👁️ c4me - See For Me

An AI-powered visual assistant that helps you see and understand the world through real-time voice conversations. c4me (See For Me) uses advanced AI to analyze images and have **natural voice conversations** about what you're looking at, making visual information accessible through conversational AI.

## ✨ Key Features

- 📸 **Image Capture**: Take photos using your device camera or upload existing images
- 🤖 **AI Analysis**: Powered by Google Gemini Vision AI for comprehensive image understanding
- 🎙️ **Real-time Voice**: WebRTC-based real-time conversations with ElevenLabs Conversational AI
- 🔄 **Bidirectional Audio**: Natural, low-latency voice interactions (no request/response delays)
- 💬 **Context-Aware**: Agent knows about your image and maintains conversation context
- 📱 **Cross-Platform**: Works on web browsers and mobile devices (iOS/Android with microphone)
- 🎨 **Modern UI**: Built with Next.js 15, React 19, TypeScript, and Tailwind CSS

## 🎯 How It Works

1. **Capture** an image using camera or upload
2. **AI Analysis** with Gemini Vision API
3. **Start Real-time Voice Conversation** - speak naturally with the AI about your image
4. **Get Instant Responses** - agent responds in real-time with natural voice

## 🗣️ Natural Voice Conversation

Unlike traditional voice assistants with request/response delays, this app uses **WebRTC for real-time bidirectional audio streaming**:

- Speak naturally without waiting
- Agent responds instantly
- Natural conversation flow
- Low latency (< 100ms)
- No button pressing needed

Example conversation:

```
You: "What do you see in this image?"
Agent: [Instantly responds with voice]

You: "Where is the bottle?"
Agent: [Responds immediately with location]

You: "Tell me more about the table"
Agent: [Provides detailed information]
```

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Mobile**: Capacitor (iOS/Android support)
- **Real-time Communication**: WebRTC for bidirectional audio streaming
- **APIs**:
  - Google Gemini Vision API (Image Analysis)
  - ElevenLabs Conversational AI + WebRTC (Real-time Voice Conversations)
  - ElevenLabs JavaScript SDK

## Prerequisites

- Node.js 18+ and npm
- Modern browser with WebRTC support (Chrome, Firefox, Safari, Edge)
- Microphone access (for voice input)
- HTTPS or localhost (required for WebRTC)
- API Keys:
  - [Google Gemini API Key](https://makersuite.google.com/app/apikey)
  - [ElevenLabs API Key](https://elevenlabs.io/)
  - [ElevenLabs Agent ID](https://elevenlabs.io/conversational-ai) (Create a conversational agent)

> 📖 For detailed information about the real-time voice feature, see [REALTIME_VOICE_GUIDE.md](REALTIME_VOICE_GUIDE.md)

## Installation

1. **Clone or navigate to the project directory**:

   ```bash
   cd image-recognition-app
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Set up environment variables**:

   Create a `.env.local` file in the root directory (use `.env.example` as template):

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your API keys:

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
   FAL_KEY=your_fal_api_key_here
   ```

   **⚠️ Important**: Never commit `.env.local` to version control. It's already in `.gitignore`.

## Development

### Web Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## Mobile Deployment

### iOS

1. **Add iOS platform**:

   ```bash
   npm run cap:add:ios
   ```

2. **Sync your web code**:

   ```bash
   npm run build
   npm run cap:sync
   ```

3. **Open in Xcode**:

   ```bash
   npm run cap:open:ios
   ```

4. Build and run from Xcode on your device or simulator.

### Android

1. **Add Android platform**:

   ```bash
   npm run cap:add:android
   ```

2. **Sync your web code**:

   ```bash
   npm run build
   npm run cap:sync
   ```

3. **Open in Android Studio**:

   ```bash
   npm run cap:open:android
   ```

4. Build and run from Android Studio on your device or emulator.

### Mobile Permissions

The app requires the following permissions:

- **Camera**: To capture photos
- **Microphone**: For voice input
- **Photos/Gallery**: To upload existing images

These permissions are automatically requested when needed.

## Usage Guide

1. **Start the Application**

   - Open the app in your browser or on your mobile device

2. **Capture/Upload an Image**

   - Tap "Take Photo" (mobile) or "Choose Image" (web)
   - Allow camera/photo permissions if prompted

3. **Wait for Analysis**

   - The image is automatically sent to Gemini for analysis
   - This usually takes 2-5 seconds

4. **Ask Questions**

   - The app will auto-activate voice listening
   - Speak your question or type it manually
   - Supported question types:
     - "What do you see" - Full description
     - "Where is the [object]?" - Object location

5. **View Responses**

   - Responses are displayed as text and spoken by the conversational agent
   - You can ask multiple follow-up questions about the same image
   - The agent maintains context throughout the conversation

6. **Start Over**
   - Click "Start Over" to analyze a new image

## Project Structure

```
image-recognition-app/
├── app/
│   ├── page.tsx                 # Main application page
│   ├── layout.tsx              # Root layout
│   └── api/                    # API routes
│       ├── gemini/
│       │   └── analyze/        # Image analysis endpoint
│       └── elevenlabs/
│           ├── conversation/   # Conversational AI endpoint
│           └── synthesize/     # Text-to-speech endpoint (legacy)
├── components/
│   ├── CameraCapture.tsx       # Camera/upload component
│   ├── VoiceInput.tsx          # Voice/text input component
│   ├── ResponseDisplay.tsx     # Response display component
│   └── LoadingState.tsx        # Loading spinner component
├── hooks/
│   ├── useCamera.ts            # Camera functionality hook
│   ├── useVoiceInput.ts        # Voice input hook
│   └── usePolling.ts           # Polling mechanism hook
├── lib/
│   ├── types.ts                # TypeScript type definitions
│   ├── gemini.ts               # Gemini API client
│   └── elevenlabs.ts           # ElevenLabs Conversational AI client
├── capacitor.config.ts         # Capacitor configuration
├── next.config.ts              # Next.js configuration
├── tailwind.config.ts          # Tailwind CSS configuration
└── .env.local                  # Environment variables (create this)
```

## API Endpoints

### POST `/api/gemini/analyze`

Analyzes an image and returns detected objects and descriptions.

**Request**:

```json
{
  "image": "base64_encoded_image_data"
}
```

**Response**:

```json
{
  "description": "Overall scene description",
  "objects": [
    {
      "name": "object name",
      "location": "object location",
      "description": "object description"
    }
  ]
}
```

### POST `/api/elevenlabs/synthesize`

Converts text to speech.

**Request**:

```json
{
  "text": "Text to convert to speech"
}
```

**Response**:

```json
{
  "audioUrl": "data:audio/mpeg;base64,..."
}
```

## Troubleshooting

### Voice Input Not Working

- Ensure microphone permissions are granted
- Check browser compatibility (Chrome/Edge recommended)
- Try using manual text input instead

### Camera Not Working on Web

- Use the file upload option instead
- Check browser camera permissions
- Try a different browser

### API Errors

- Verify all API keys are correctly set in `.env.local`
- Check API key permissions and quotas
- Review console logs for detailed error messages
- Ensure your ElevenLabs Agent ID is correctly configured

### Mobile Build Issues

- Ensure Xcode (iOS) or Android Studio (Android) is installed
- Run `npm run cap:sync` after code changes
- Check Capacitor documentation for platform-specific issues

## Best Practices

1. **Security**:

   - Never commit API keys to version control
   - Always use `.env.local` for sensitive data
   - API routes keep keys server-side

2. **Performance**:

   - Compress images before uploading if they're very large
   - Conversational AI provides natural, context-aware responses
   - Optimize image analysis for faster processing

3. **User Experience**:
   - Provide clear loading states
   - Handle errors gracefully with user-friendly messages
   - Support both voice and text input for accessibility
   - Leverage conversational AI for natural interactions

## Contributing

1. Follow TypeScript best practices
2. Add JSDoc comments to functions
3. Use meaningful variable names
4. Write clean, readable code
5. Test on both web and mobile before committing

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Support

For issues or questions:

1. Check the troubleshooting section
2. Review API provider documentation
3. Check browser console for error messages

## Acknowledgments

- Google Gemini for image analysis
- ElevenLabs for Conversational AI
- Capacitor for mobile deployment
- Next.js team for the framework
