# Architecture Documentation

This document describes the technical architecture of the Image Recognition App.

## Overview

The application follows a modern web architecture with Next.js as the foundation, providing both server-side API routes for secure key management and client-side interactivity for real-time user experiences.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         User Interface                       │
│  (Next.js App Router + React Components + Tailwind CSS)     │
└─────────────────┬───────────────────────────┬───────────────┘
                  │                           │
        ┌─────────▼─────────┐       ┌────────▼────────┐
        │  Client-Side      │       │  Custom Hooks   │
        │  Components       │       │  (State Logic)  │
        └─────────┬─────────┘       └────────┬────────┘
                  │                           │
        ┌─────────▼───────────────────────────▼─────────┐
        │           Next.js API Routes (Server)         │
        │         (Secure API Key Management)           │
        └─────────┬───────────────────────┬─────────────┘
                  │                       │
        ┌─────────▼────────┐    ┌────────▼─────────┐
        │  External APIs   │    │  Native Features │
        │  - Gemini        │    │  - Camera        │
        │  - ElevenLabs    │    │  - Microphone    │
        │  - fal.ai        │    │  (Capacitor)     │
        └──────────────────┘    └──────────────────┘
```

## Technology Stack

### Frontend

- **Next.js 15**: React framework with App Router
- **React 19**: UI component library
- **TypeScript 5**: Type-safe development
- **Tailwind CSS 4**: Utility-first CSS framework

### Mobile

- **Capacitor 7**: Native mobile wrapper
  - Bridges web code to native iOS/Android
  - Provides native camera access
  - Handles platform-specific permissions

### External APIs

1. **Google Gemini API**: Image analysis and object detection
2. **ElevenLabs API**: Text-to-speech synthesis
3. **fal.ai API**: AI-powered video generation
4. **Web Speech API**: Browser-based speech-to-text

## Component Architecture

### 1. Main Application (`app/page.tsx`)

**Responsibilities**:

- Overall application state management
- Workflow orchestration
- Mode determination (describe/find/show)
- API communication coordination

**State Management**:

```typescript
{
  currentStep: 'capture' | 'analyzing' | 'interact',
  image: string | null,
  analysisResult: GeminiAnalysisResponse | null,
  currentResponse: string | null,
  currentVideoUrl: string | null,
  isProcessing: boolean,
  error: string | null
}
```

### 2. CameraCapture Component

**Purpose**: Handle image capture across platforms

**Features**:

- Platform detection (web vs native)
- Camera access via Capacitor (mobile)
- File upload fallback (web)
- Image preview
- Error handling

### 3. VoiceInput Component

**Purpose**: Voice and text input handling

**Features**:

- Auto-listen mode after analysis
- Web Speech API integration
- Manual text input fallback
- Visual feedback during listening
- Transcript handling

### 4. ResponseDisplay Component

**Purpose**: Display AI responses

**Features**:

- Text response rendering
- Video playback
- Audio playback (TTS)
- Loading states
- Error messages

### 5. LoadingState Component

**Purpose**: Consistent loading UI

**Features**:

- Animated spinner
- Progress percentage
- Custom messages

## API Route Architecture

### Security Model

All API keys are stored server-side in environment variables and never exposed to the client. API routes act as secure proxies.

### API Routes

#### 1. `/api/gemini/analyze`

**Method**: POST  
**Purpose**: Analyze images using Gemini

**Flow**:

```
Client → API Route → Gemini API → API Route → Client
```

**Security**:

- API key retrieved from `process.env.GEMINI_API_KEY`
- Image validation before processing
- Error sanitization before sending to client

#### 2. `/api/elevenlabs/synthesize`

**Method**: POST  
**Purpose**: Convert text to speech

**Flow**:

```
Client → API Route → ElevenLabs API → API Route → Client
```

**Security**:

- API key from `process.env.ELEVENLABS_API_KEY`
- Text length validation
- Audio returned as base64 data URL

#### 3. `/api/fal/generate`

**Method**: POST  
**Purpose**: Initiate video generation

**Flow**:

```
Client → API Route → fal.ai API → Job ID → Client
```

**Async Pattern**:

- Returns job ID immediately
- Client polls status endpoint
- Non-blocking operation

#### 4. `/api/fal/status/[jobId]`

**Method**: GET  
**Purpose**: Check video generation status

**Flow**:

```
Client → API Route → fal.ai Status → API Route → Client
```

**Polling**:

- Client polls every 2 seconds
- Exponential backoff (max 10s interval)
- Maximum 30 attempts

## Custom Hooks

### 1. `useCamera`

**Purpose**: Abstract camera operations

**Returns**:

```typescript
{
  image: string | null,
  error: string | null,
  isCapturing: boolean,
  captureImage: () => Promise<void>,
  uploadImage: (file: File) => Promise<void>,
  clearImage: () => void,
  isNative: boolean
}
```

### 2. `useVoiceInput`

**Purpose**: Manage voice input via Web Speech API

**Returns**:

```typescript
{
  isListening: boolean,
  transcript: string,
  error: string | null,
  startListening: () => void,
  stopListening: () => void,
  clearTranscript: () => void
}
```

### 3. `usePolling`

**Purpose**: Generic polling mechanism with backoff

**Returns**:

```typescript
{
  data: T | null,
  isPolling: boolean,
  error: string | null,
  attempts: number,
  startPolling: () => void,
  stopPolling: () => void
}
```

## Data Flow

### Image Capture Flow

```
1. User captures/uploads image
   ↓
2. Image converted to base64
   ↓
3. Image sent to /api/gemini/analyze
   ↓
4. Gemini analyzes image
   ↓
5. Returns description + object list
   ↓
6. App transitions to interact mode
   ↓
7. Auto-activate voice listening
```

### Describe Mode Flow

```
1. User says "Describe it"
   ↓
2. Mode determined as 'describe'
   ↓
3. Full description extracted
   ↓
4. Text sent to /api/elevenlabs/synthesize
   ↓
5. Audio returned and played
   ↓
6. Text displayed on screen
```

### Find Mode Flow

```
1. User says "Where is [object]"
   ↓
2. Mode determined as 'find'
   ↓
3. Object name extracted
   ↓
4. Object searched in analysis results
   ↓
5. Location description generated
   ↓
6. Text sent to TTS
   ↓
7. Audio played + text displayed
```

### Show Mode Flow

```
1. User says "Show me [object]"
   ↓
2. Mode determined as 'show'
   ↓
3. Object name extracted
   ↓
4. POST to /api/fal/generate
   ↓
5. Job ID returned
   ↓
6. Client starts polling /api/fal/status/[jobId]
   ↓
7. Poll every 2s (exponential backoff)
   ↓
8. When completed, video URL returned
   ↓
9. Video displayed and played
```

## Error Handling Strategy

### Levels of Error Handling

1. **Component Level**: Local try-catch blocks, user-friendly messages
2. **API Route Level**: Validation, sanitization, proper status codes
3. **Client Library Level**: Retry logic, fallback options

### Error Display

- Errors shown in dedicated error components
- Red background with clear message
- Doesn't break entire application
- Allows retry/recovery

## Performance Optimizations

1. **Async Operations**: All API calls are non-blocking
2. **Polling with Backoff**: Reduces server load
3. **Image Optimization**: Unoptimized images for faster loading
4. **Component Lazy Loading**: Could be added for larger apps
5. **State Minimization**: Only essential state tracked

## Security Considerations

1. **API Keys**: Never exposed to client
2. **Server-Side Validation**: All inputs validated
3. **Environment Variables**: Used for all secrets
4. **HTTPS**: Required for camera/microphone access
5. **CORS**: Configured on API routes

## Deployment Strategies

### Web Deployment

**Recommended Platforms**:

- Vercel (optimal for Next.js)
- Netlify
- AWS Amplify
- Custom Node.js server

**Requirements**:

- Node.js 18+ runtime
- Environment variables configured
- Build command: `npm run build`
- Start command: `npm start`

### Mobile Deployment

**iOS**:

1. Build Next.js app
2. Sync with Capacitor
3. Open in Xcode
4. Configure signing & provisioning
5. Build for App Store

**Android**:

1. Build Next.js app
2. Sync with Capacitor
3. Open in Android Studio
4. Configure signing keys
5. Build APK/AAB for Play Store

## Future Enhancements

### Potential Improvements

1. **Caching**: Cache analysis results for same images
2. **Offline Mode**: Store recent analyses locally
3. **Multi-Language**: Support multiple languages for TTS/STT
4. **Custom Voices**: Allow users to select different voices
5. **History**: Save previous image analyses
6. **Sharing**: Share videos and descriptions
7. **Batch Processing**: Analyze multiple images at once
8. **Real-time Video**: Analyze video streams
9. **AR Integration**: Overlay information on camera view
10. **Accessibility**: Enhanced screen reader support

### Scalability Considerations

- **Rate Limiting**: Add rate limits on API routes
- **Queueing**: Queue video generation jobs
- **CDN**: Serve generated videos from CDN
- **Database**: Store user sessions and history
- **Authentication**: Add user accounts
- **Analytics**: Track usage patterns

## Testing Strategy

### Recommended Tests

1. **Unit Tests**: Test utility functions
2. **Component Tests**: Test React components
3. **Integration Tests**: Test API routes
4. **E2E Tests**: Test full workflows
5. **Mobile Tests**: Test on real devices

### Testing Tools

- Jest for unit tests
- React Testing Library for components
- Cypress for E2E tests
- Detox for mobile E2E tests

## Monitoring & Logging

### Recommended Practices

1. **Error Tracking**: Sentry or similar
2. **Analytics**: Google Analytics or Mixpanel
3. **API Monitoring**: Monitor API response times
4. **User Behavior**: Track feature usage
5. **Performance**: Monitor Core Web Vitals

## Conclusion

This architecture provides a solid foundation for a production-ready image recognition application with voice interaction. It balances developer experience, user experience, security, and performance while remaining extensible for future enhancements.
