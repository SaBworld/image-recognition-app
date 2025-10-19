import { NextRequest, NextResponse } from "next/server";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

/**
 * API route to get a WebRTC signed URL for real-time conversation with ElevenLabs agent
 * Note: Overrides are handled client-side via useConversation hook config
 */
export async function POST(request: NextRequest) {
  try {
    await request.json(); // Read body to prevent errors, but don't use it

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "ElevenLabs API key not configured" }, { status: 500 });
    }

    const agentId = process.env.ELEVENLABS_AGENT_ID;
    if (!agentId) {
      return NextResponse.json({ error: "ElevenLabs Agent ID not configured" }, { status: 500 });
    }

    console.log("🎙️ Generating WebRTC signed URL for agent:", agentId);

    // Initialize ElevenLabs client
    const elevenlabs = new ElevenLabsClient({
      apiKey: apiKey,
    });

    // Get WebRTC signed URL
    // Overrides are handled client-side in the useConversation hook
    const response = await elevenlabs.conversationalAi.conversations.getSignedUrl({
      agentId: agentId,
    });

    console.log("✅ WebRTC signed URL generated");

    return NextResponse.json({
      signedUrl: response.signedUrl,
    });
  } catch (error) {
    console.error("Error generating WebRTC token:", error);
    return NextResponse.json(
      {
        error: "Failed to generate WebRTC token",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
