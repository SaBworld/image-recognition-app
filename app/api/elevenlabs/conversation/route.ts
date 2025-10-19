/**
 * API route for ElevenLabs Conversational AI
 * POST /api/elevenlabs/conversation
 */

import { NextRequest, NextResponse } from "next/server";
import { conversationWithAgent } from "@/lib/elevenlabs";

export async function POST(request: NextRequest) {
  try {
    const { userMessage, context, conversationId } = await request.json();

    if (!userMessage) {
      return NextResponse.json({ error: "User message is required" }, { status: 400 });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "ElevenLabs API key not configured" }, { status: 500 });
    }

    // Optional: Get agent ID from environment variable
    const agentId = process.env.ELEVENLABS_AGENT_ID || null;

    // Log what's being sent to the agent
    console.log("🎤 ElevenLabs Agent Request:");
    console.log("Agent ID:", agentId || "None (using fallback TTS)");
    console.log("User Message:", userMessage);
    console.log("Context (Gemini Description):", context?.substring(0, 200) + "...");
    console.log("Conversation ID:", conversationId || "New");

    const result = await conversationWithAgent(apiKey, agentId, userMessage, context, conversationId);

    // Log the agent's response
    console.log("🔊 ElevenLabs Agent Response:");
    console.log("Response Text:", result.text);
    console.log("Has Audio:", !!result.audioBase64);
    console.log("Conversation ID:", result.conversationId);

    return NextResponse.json({
      audioUrl: `data:audio/mpeg;base64,${result.audioBase64}`,
      text: result.text,
      conversationId: result.conversationId,
    });
  } catch (error) {
    console.error("Error in conversational AI:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to process conversation",
      },
      { status: 500 }
    );
  }
}
