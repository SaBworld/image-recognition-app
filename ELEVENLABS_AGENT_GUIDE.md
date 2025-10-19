# ElevenLabs Conversational Agent Integration

This document explains how the ElevenLabs Conversational AI agent is integrated into the Image Recognition App.

## Overview

The app has been upgraded from simple text-to-speech to **full conversational AI** using ElevenLabs Conversational Agents. This allows for:

- **Natural conversations** with context awareness
- **Continuous dialogue** across multiple questions about the same image
- **Intelligent responses** that understand both the image context and user intent
- **Automatic fallback** to simple TTS if no agent is configured

## How It Works

### 1. **Conversation Flow**

```
User uploads image
   ↓
Gemini analyzes image
   ↓
User asks question (voice or text)
   ↓
ElevenLabs Agent receives:
   - User's question
   - Image analysis context
   - Previous conversation history
   ↓
Agent responds with:
   - Natural language answer
   - Audio (spoken response)
   ↓
Conversation continues with context maintained
```

### 2. **Context Provision**

The agent receives structured context for each interaction:

**For "What do you see" (describe mode):**

```
Context: [Full image description from Gemini]
User question: "What do you see in this image?"
```

**For "Where is X" (find mode):**

```
Context: Image context: [Full description]
Object found: The [object] is [location]. [description]
User question: "Where is the bottle?"
```

**For "Show me X" (show mode):**

```
Context: Image context: [Full description]
Generated animated video of [object]
User question: "Show me the bottle"
```

### 3. **Conversation Continuity**

- Each conversation session gets a unique `conversationId`
- The ID is maintained throughout the interaction with a single image
- When user starts over (new image), the conversation resets
- This allows the agent to remember context from previous questions

## Setup

### Step 1: Create an Agent

1. Go to [ElevenLabs Conversational AI](https://elevenlabs.io/conversational-ai)
2. Click "Create New Agent"
3. Configure your agent:

**Recommended Prompt:**

```
You are a helpful and friendly image analysis assistant. Users will ask questions about
images they've uploaded. You'll receive context about what's in the image along with
their specific question.

Your role is to:
- Provide clear, concise answers based on the image context
- Be conversational and natural in your responses
- Help users understand what they're seeing in the image
- Answer follow-up questions while maintaining context

When describing objects or scenes, be specific but not overly technical. Keep responses
brief (2-3 sentences) unless asked for more detail.
```

4. Choose a voice that matches your app's personality
5. Save the agent and copy the **Agent ID**

### Step 2: Configure Environment

Add to your `.env.local`:

```env
ELEVENLABS_AGENT_ID=your_agent_id_here
```

**Without Agent ID:** App uses simple text-to-speech (works but less natural)
**With Agent ID:** App uses conversational AI (recommended)

### Step 3: Test

1. Upload an image
2. Ask "What do you see?"
3. Follow up with "Tell me more about the [object]"
4. Notice how the agent remembers context!

## Technical Implementation

### New API Endpoint

**`/api/elevenlabs/conversation`**

Handles conversational agent interactions:

```typescript
POST /api/elevenlabs/conversation
{
  "userMessage": "Where is the bottle?",
  "context": "Image contains: bottle, table, chair...",
  "conversationId": "optional-for-continuity"
}

Response:
{
  "audioUrl": "data:audio/mpeg;base64,...",
  "text": "The bottle is on the table...",
  "conversationId": "abc123"
}
```

### Updated Functions

**`lib/elevenlabs.ts`:**

- `conversationWithAgent()` - New function for agent interactions
- `synthesizeSpeech()` - Kept as fallback

**`app/page.tsx`:**

- Added `conversationId` state for session continuity
- Updated all handler functions to use conversational agent
- Pass user's original question + image context to agent

## Benefits

### 🎯 Natural Conversations

Agent can handle variations like:

- "What do you see?"
- "Tell me what's in this picture"
- "Describe it"
- "What am I looking at?"

### 🧠 Context Awareness

Agent remembers:

- What's in the image
- Previous questions in this session
- User's apparent intent

### 💬 Better Responses

Instead of robotic TTS:

> "The image shows a bottle on a table with a chair."

You get natural responses:

> "I can see a bottle sitting on the table. It looks like it's positioned near the center, and there's also a chair in the background."

### 🔄 Smooth Fallback

If agent unavailable or not configured:

- App automatically uses simple TTS
- No errors or crashes
- Graceful degradation

## Advanced Configuration

### Custom Agent Behaviors

You can create specialized agents for different use cases:

**Educational Agent:**

```
You are a patient teacher helping students learn about objects and scenes. When
describing images, include interesting facts and encourage curiosity.
```

**Accessibility Agent:**

```
You provide detailed visual descriptions for visually impaired users. Be thorough
but organized, describing the scene systematically from foreground to background.
```

**Technical Agent:**

```
You analyze images with technical precision, identifying materials, colors, textures,
and spatial relationships with accuracy.
```

### Multiple Agents

You could extend the app to support multiple agents:

```typescript
// In .env.local
ELEVENLABS_AGENT_ID_CASUAL = agent_id_1;
ELEVENLABS_AGENT_ID_TECHNICAL = agent_id_2;
ELEVENLABS_AGENT_ID_EDUCATIONAL = agent_id_3;

// Let users choose their preferred agent style
```

## Troubleshooting

### Agent Not Responding

- Check that `ELEVENLABS_AGENT_ID` is set correctly
- Verify agent is active in ElevenLabs dashboard
- Check browser console for API errors

### Fallback to TTS

If you hear simple TTS instead of conversational responses:

- Agent ID might be missing or incorrect
- ElevenLabs Conversational API might have errors
- Check server logs for error details

### No Context Retention

If agent doesn't remember previous questions:

- Check that `conversationId` is being maintained
- Verify you haven't started over (which resets the session)
- Check for any state management issues

## API Costs

**ElevenLabs Conversational AI:**

- Charged per character generated
- Includes both text and audio in response
- More expensive than simple TTS but provides better UX

**Tips to manage costs:**

- Use concise agent prompts to get shorter responses
- Set up usage limits in ElevenLabs dashboard
- Consider using simple TTS for development, agent for production

## Future Enhancements

Possible improvements:

- [ ] Voice interruption support
- [ ] Real-time streaming responses
- [ ] Multi-turn conversation history
- [ ] Agent personality selection
- [ ] Language support (multilingual agents)
- [ ] Custom voice cloning integration

## Learn More

- [ElevenLabs Conversational AI Docs](https://elevenlabs.io/docs/conversational-ai)
- [Agent Configuration Best Practices](https://elevenlabs.io/docs/conversational-ai/agents)
- [API Reference](https://elevenlabs.io/docs/api-reference)
