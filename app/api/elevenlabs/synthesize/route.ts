/**
 * API route for ElevenLabs text-to-speech synthesis
 * POST /api/elevenlabs/synthesize
 */

import { NextRequest, NextResponse } from "next/server";
import { synthesizeSpeech } from "@/lib/elevenlabs";

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "ElevenLabs API key not configured" }, { status: 500 });
    }

    const audioBase64 = await synthesizeSpeech(apiKey, text);

    return NextResponse.json({
      audioUrl: `data:audio/mpeg;base64,${audioBase64}`,
    });
  } catch (error) {
    console.error("Error synthesizing speech:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to synthesize speech",
      },
      { status: 500 }
    );
  }
}
