# Real-time Voice Conversation Guide

## Overview

The application now uses **ElevenLabs Real-time Conversational AI** with WebRTC for natural, bidirectional voice conversations. This is a significant upgrade from the previous text-to-speech approach.

## Architecture

### WebRTC Connection Flow

```
1. User captures image
2. Gemini analyzes image → generates context
3. App requests WebRTC signed URL from ElevenLabs
4. Browser establishes WebRTC peer connection
5. Real-time bidirectional audio streaming begins
6. User speaks naturally, agent responds in real-time
```

### Key Components

#### 1. `useElevenLabsConversation` Hook

Location: `/hooks/useElevenLabsConversation.ts`

Manages the WebRTC connection lifecycle:

- **startConversation(context?)**: Initiates WebRTC connection with optional image context
- **endConversation()**: Closes connection and cleans up resources
- **toggleMute()**: Mutes/unmutes user's microphone
- **sendMessage(message)**: Sends text messages via data channel
- **status**: Current connection state (isConnected, isAgentSpeaking, isMuted, error)

#### 2. WebRTC Token API Route

Location: `/app/api/elevenlabs/webrtc-token/route.ts`

Server-side endpoint that:

- Validates API credentials
- Uses ElevenLabs SDK to generate signed WebRTC URL
- Returns signed URL to client for establishing connection

#### 3. RealtimeConversation Component

Location: `/components/RealtimeConversation.tsx`

User interface for real-time conversation:

- Connection status indicator
- Visual feedback when agent is speaking
- Mute/unmute button
- End conversation button
- Auto-start capability with context

## How It Works

### WebRTC Setup

```typescript
// 1. Get user's microphone
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

// 2. Create peer connection
const peerConnection = new RTCPeerConnection();

// 3. Add audio tracks
stream.getTracks().forEach((track) => {
  peerConnection.addTrack(track, stream);
});

// 4. Handle incoming audio from agent
peerConnection.ontrack = (event) => {
  audioElement.srcObject = event.streams[0];
  audioElement.play();
};

// 5. Create offer and exchange with ElevenLabs
const offer = await peerConnection.createOffer();
await peerConnection.setLocalDescription(offer);

const response = await fetch(signedUrl, {
  method: "POST",
  body: offer.sdp,
});

const answerSdp = await response.text();
await peerConnection.setRemoteDescription({ type: "answer", sdp: answerSdp });
```

### Context Integration

The image analysis from Gemini is passed as context to the conversation:

```typescript
const context = `Image Analysis:
${description}

Detected Objects: ${objects.join(", ")}`;

startConversation(context);
```

The agent receives this context and can reference it during the conversation.

## Features

### ✅ Real-time Audio Streaming

- Low-latency bidirectional audio
- Natural conversation flow
- No request/response delays

### ✅ Context Awareness

- Agent knows about the captured image
- Can answer questions about detected objects
- Maintains conversation context

### ✅ User Controls

- **Mute/Unmute**: Control microphone
- **End Conversation**: Clean disconnect
- **Visual Feedback**: See when agent is speaking

### ✅ Error Handling

- Connection failures
- Microphone permission issues
- Network interruptions

## Browser Requirements

### Supported Browsers

- ✅ Chrome/Edge (v90+)
- ✅ Firefox (v88+)
- ✅ Safari (v15+)
- ✅ Mobile Chrome (Android)
- ✅ Mobile Safari (iOS 15+)

### Required Permissions

- **Microphone Access**: Required for voice input
- **HTTPS/Localhost**: WebRTC requires secure context

## Configuration

### Environment Variables

```env
# Required for real-time voice
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_AGENT_ID=agent_...

# Required for image analysis
GEMINI_API_KEY=...
```

### Agent Configuration

In the ElevenLabs dashboard:

1. Create/configure your conversational AI agent
2. Set the agent's voice and personality
3. Configure conversation settings:
   - Language
   - Response style
   - Context handling

## Comparison: Before vs After

### Before (Text-to-Speech)

```
User → Voice Input → Text
↓
Gemini Analysis
↓
Text → ElevenLabs TTS → Audio
↓
Play Audio Response
```

**Limitations:**

- Request/response delays
- No true conversation flow
- Context not maintained between turns
- One-way audio (TTS only)

### After (Real-time WebRTC)

```
User ⟷ WebRTC Connection ⟷ Agent
       (Bidirectional Audio)

Context: Gemini Analysis
```

**Advantages:**

- ✅ Natural conversation
- ✅ Low latency
- ✅ Continuous context
- ✅ Bidirectional streaming
- ✅ Agent can interrupt/respond naturally

## Usage Example

```typescript
const { status, startConversation, endConversation, toggleMute } = useElevenLabsConversation();

// Start conversation with image context
const context = "Image shows a blue bottle on a wooden table";
await startConversation(context);

// User speaks naturally into microphone
// Agent responds in real-time

// Control the conversation
toggleMute(); // Mute microphone
endConversation(); // End session
```

## Troubleshooting

### No Audio from Agent

1. Check browser audio permissions
2. Verify agent ID is correct
3. Check browser console for WebRTC errors
4. Ensure HTTPS (or localhost for testing)

### Microphone Not Working

1. Grant microphone permission when prompted
2. Check browser settings for mic access
3. Verify no other app is using the microphone
4. Try refreshing the page

### Connection Fails

1. Verify `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID` are set
2. Check network connectivity
3. Review server logs for token generation errors
4. Ensure ElevenLabs agent exists and is active

### Agent Doesn't Know About Image

1. Verify Gemini analysis completed successfully
2. Check console logs for context being sent
3. Ensure context is passed to `startConversation()`

## Performance

### Network Requirements

- **Minimum**: 256 kbps (audio only)
- **Recommended**: 512 kbps for optimal quality
- **Latency**: < 100ms for best experience

### Audio Quality

- **Codec**: Opus (WebRTC standard)
- **Sample Rate**: 48 kHz
- **Bitrate**: Adaptive (16-48 kbps)

## Security

### Data Privacy

- Audio streams directly between browser and ElevenLabs
- No audio stored on our servers
- Context data sent encrypted (HTTPS)

### Authentication

- API keys stored securely in environment variables
- Signed URLs expire after use
- No exposed credentials in client code

## Future Enhancements

Potential improvements:

- [ ] Conversation history/transcript
- [ ] Multiple language support
- [ ] Custom wake words
- [ ] Voice activity detection tuning
- [ ] Conversation analytics
- [ ] Export conversation logs

## Resources

- [ElevenLabs Conversational AI Docs](https://elevenlabs.io/docs/conversational-ai)
- [WebRTC Documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [ElevenLabs JavaScript SDK](https://github.com/elevenlabs/elevenlabs-js)

## Support

For issues or questions:

1. Check browser console for errors
2. Review ElevenLabs dashboard for agent status
3. Verify all environment variables are set
4. Test with a simple "Hello" conversation first
