/**
 * Main application page - Image Recognition with Real-time Voice Interaction
 */

'use client';

import { useState, useCallback } from 'react';
import CameraCapture from '@/components/CameraCapture';
import RealtimeConversation from '@/components/RealtimeConversation';
import LoadingState from '@/components/LoadingState';
import { GeminiAnalysisResponse } from '@/lib/types';

export default function Home() {
  // Application state
  const [currentStep, setCurrentStep] = useState<
    'capture' | 'analyzing' | 'interact'
  >('capture');
  const [image, setImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<GeminiAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Handles image capture from camera/upload
   */
  const handleImageCapture = useCallback(async (capturedImage: string) => {
    setImage(capturedImage);
    setCurrentStep('analyzing');
    setError(null);

    try {
      // Send image to Gemini for analysis
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: capturedImage }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const result: GeminiAnalysisResponse = await response.json();
      setAnalysisResult(result);
      setCurrentStep('interact');

      // Log Gemini analysis result
      console.log('✅ Gemini Analysis Complete:');
      console.log('📝 Description:', result.description);
      console.log('🔍 Objects found:', result.objects);
      console.log('💬 Starting real-time conversation with context');
      // call after explaining to the user why the microphone access is needed
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  stream.getTracks().forEach(track => track.stop());
  console.log('🔊 Microphone access granted');

    } catch (err) {
      console.error('Error analyzing image:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to analyze image'
      );
      setCurrentStep('capture');
    }
  }, []);

  /**
   * Resets the application to start over
   */
  const handleReset = () => {
    setCurrentStep('capture');
    setImage(null);
    setAnalysisResult(null);
    setError(null);
  };

  // Build context from analysis for the conversation
  const conversationContext = analysisResult
    ? `Image Analysis:\n${analysisResult.description}\n\nDetected Objects: ${analysisResult.objects.map(obj => `${obj.name} (${obj.location})`).join(', ')}`
    : undefined;

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            👁️ c4me - See For Me
          </h1>
          <p className="text-gray-600">
            Your AI-powered visual assistant with real-time voice conversation
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-center">{error}</p>
          </div>
        )}

        {/* Step 1: Capture Image */}
        {currentStep === 'capture' && (
          <CameraCapture onImageCapture={handleImageCapture} />
        )}

        {/* Step 2: Analyzing */}
        {currentStep === 'analyzing' && (
          <div className="w-full max-w-2xl mx-auto">
            <LoadingState message="Analyzing your image with AI..." />
          </div>
        )}

        {/* Step 3: Real-time Voice Interaction */}
        {currentStep === 'interact' && (
          <>
            {/* Show captured image */}
            {image && (
              <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
                <div className="relative rounded-lg overflow-hidden mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt="Analyzed"
                    className="w-full h-auto max-h-64 object-contain bg-gray-100"
                  />
                </div>
                
                {/* Analysis Summary */}
                {analysisResult && (
                  <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-2">Image Analysis:</h3>
                    <p className="text-gray-700 text-sm line-clamp-3">{analysisResult.description}</p>
                  </div>
                )}

                <button
                  onClick={handleReset}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  📷 Capture New Image
                </button>
              </div>
            )}

            {/* Real-time Voice Conversation */}
            <RealtimeConversation
              context={conversationContext}
              onEnd={handleReset}
            />
          </>
        )}

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm mt-8">
          <p className="font-semibold text-gray-700 mb-2">
            👁️ c4me - See For Me
          </p>
          <p>
            Powered by Gemini Vision AI & ElevenLabs Real-time Conversational AI
          </p>
          <p className="mt-1 text-xs">
            Making the visual world accessible through AI conversation
          </p>
        </div>
      </div>
    </main>
  );
}
