/**
 * Gemini API client for image analysis
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeminiAnalysisResponse, DetectedObject } from "./types";

/**
 * Analyzes an image using Gemini API and extracts object information
 * @param apiKey - Gemini API key
 * @param imageBase64 - Base64 encoded image data
 * @returns Analysis result with description and detected objects
 */
export async function analyzeImage(apiKey: string, imageBase64: string): Promise<GeminiAnalysisResponse> {
  if (!apiKey) {
    throw new Error("Gemini API key is required");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  // Remove data URL prefix if present
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

  const prompt = `Analyze this image in detail. Please provide:
1. A comprehensive description of the scene
2. A detailed list of all visible objects with their locations and descriptions

Format your response as JSON with this structure:
{
  "description": "Overall scene description",
  "objects": [
    {
      "name": "object name",
      "location": "where the object is located in the image",
      "description": "detailed description of the object"
    }
  ]
}`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Data,
      },
    },
  ]);

  const response = result.response;
  const text = response.text();

  try {
    // Try to parse JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);

      // Clean and validate the description text
      const cleanDescription = (parsed.description || text).trim();

      return {
        description: cleanDescription,
        objects: Array.isArray(parsed.objects) ? parsed.objects : [],
      };
    }
  } catch (e) {
    // If JSON parsing fails, create a structured response from the text
    console.warn("Failed to parse JSON from Gemini response, using fallback", e);
  }

  // Fallback: return the cleaned text as description
  return {
    description: text.trim(),
    objects: [],
  };
}

/**
 * Finds a specific object in the analysis results
 * @param objects - List of detected objects
 * @param objectName - Name of the object to find
 * @returns Object information or null if not found
 */
export function findObject(objects: DetectedObject[], objectName: string): DetectedObject | null {
  const normalized = objectName.toLowerCase().trim();
  return (
    objects.find((obj) => obj.name.toLowerCase().includes(normalized) || normalized.includes(obj.name.toLowerCase())) || null
  );
}
