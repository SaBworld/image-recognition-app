/**
 * ElevenLabs API client for conversational AI
 * Note: The SDK is designed for WebRTC real-time conversations, not simple request/response.
 * For text-based conversations, we use the ElevenLabs textToSpeech SDK method.
 */

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

interface ConversationResponse {
  audioBase64: string;
  text: string;
  conversationId?: string;
}

/**
 * Creates or continues a conversation with an ElevenLabs conversational agent
 * Uses the agent's voice for text-to-speech of the provided context/message
 * @param apiKey - ElevenLabs API key
 * @param agentId - Agent ID (REQUIRED) - uses the agent's voice configuration
 * @param userMessage - User's message/question
 * @param context - Optional context to provide to the agent (e.g., image description)
 * @param conversationId - Optional conversation ID to continue existing conversation
 * @returns Audio response and text
 */
export async function conversationWithAgent(
  apiKey: string,
  agentId: string | null,
  userMessage: string,
  context?: string,
  conversationId?: string
): Promise<ConversationResponse> {
  if (!apiKey) {
    throw new Error("ElevenLabs API key is required");
  }

  if (!agentId) {
    throw new Error("ElevenLabs Agent ID is required. Please set ELEVENLABS_AGENT_ID in your .env.local file");
  }

  const cleanMessage = userMessage.trim();
  if (!cleanMessage) {
    throw new Error("User message is required");
  }

  // Build the response message with context
  // The context from Gemini is what we'll speak
  const textToSpeak = context || cleanMessage;

  // Log what we're sending
  console.log("📨 Converting to speech with agent voice:", agentId);
  console.log("Text:", textToSpeak.substring(0, 200) + "...");

  try {
    // Initialize ElevenLabs client
    const elevenlabs = new ElevenLabsClient({
      apiKey: apiKey,
    });

    // Use the agent ID as the voice ID for text-to-speech
    // This will use the voice configured for the agent
    const audioStream = await elevenlabs.textToSpeech.convert(agentId, {
      text: textToSpeak,
      modelId: "eleven_turbo_v2_5",
    });

    // Convert stream to buffer
    const reader = audioStream.getReader();
    const chunks: Uint8Array[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }

    const audioBuffer = Buffer.concat(chunks);
    const audioBase64 = audioBuffer.toString("base64");

    console.log("🔊 ElevenLabs Audio generated successfully");

    return {
      audioBase64,
      text: textToSpeak,
      conversationId: conversationId || `conv_${Date.now()}`,
    };
  } catch (error) {
    console.error("ElevenLabs SDK error:", error);
    throw new Error(`ElevenLabs error: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
