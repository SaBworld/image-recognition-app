/**
 * API route for Gemini image analysis
 * POST /api/gemini/analyze
 */

import { NextRequest, NextResponse } from "next/server";
import { analyzeImage } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
    }

    const result = await analyzeImage(apiKey, image);

    // Log the Gemini analysis result
    console.log("🤖 Gemini API Response:");
    console.log("Description:", result.description);
    console.log("Objects:", result.objects.map((obj) => obj.name).join(", "));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error analyzing image:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to analyze image",
      },
      { status: 500 }
    );
  }
}
