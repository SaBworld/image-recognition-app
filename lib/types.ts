/**
 * Type definitions for the image recognition application
 */

/**
 * Mode of interaction for the application
 */
export type InteractionMode = "describe" | "find";

/**
 * Response from Gemini API image analysis
 */
export interface GeminiAnalysisResponse {
  description: string;
  objects: DetectedObject[];
}

/**
 * Object detected in an image
 */
export interface DetectedObject {
  name: string;
  location: string;
  description: string;
}

/**
 * Request to analyze an image
 */
export interface AnalyzeImageRequest {
  image: string; // base64 encoded image
}

/**
 * Request to synthesize speech from text
 */
export interface SynthesizeSpeechRequest {
  text: string;
}

/**
 * Response from speech synthesis
 */
export interface SynthesizeSpeechResponse {
  audioUrl: string;
}

/**
 * Request to transcribe audio
 */
export interface TranscribeAudioRequest {
  audio: string; // base64 encoded audio
}

/**
 * Response from audio transcription
 */
export interface TranscribeAudioResponse {
  text: string;
}

/**
 * Application state
 */
export interface AppState {
  image: string | null;
  analysisResult: GeminiAnalysisResponse | null;
  mode: InteractionMode | null;
  isListening: boolean;
  isLoading: boolean;
  currentResponse: string | null;
  error: string | null;
}
