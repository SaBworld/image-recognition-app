/**
 * Response display component for text and video responses
 */

'use client';

import { useEffect, useRef } from 'react';

interface ResponseDisplayProps {
  text?: string;
  videoUrl?: string;
  isLoading?: boolean;
  loadingMessage?: string;
}

export default function ResponseDisplay({
  text,
  videoUrl,
  isLoading,
  loadingMessage,
}: ResponseDisplayProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Auto-play audio when text changes (from TTS)
  useEffect(() => {
    if (text && audioRef.current) {
      audioRef.current.play().catch((err) => {
        console.error('Error playing audio:', err);
      });
    }
  }, [text]);

  if (isLoading) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="flex flex-col items-center justify-center py-8 space-y-4">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          {loadingMessage && (
            <p className="text-gray-600 text-center animate-pulse">
              {loadingMessage}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!text && !videoUrl) {
    return null;
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
        Response
      </h3>

      <div className="space-y-4">
        {text && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
              {text}
            </p>
          </div>
        )}

        {videoUrl && (
          <div className="relative rounded-lg overflow-hidden bg-gray-100">
            <video
              src={videoUrl}
              controls
              autoPlay
              loop
              className="w-full h-auto"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        )}
      </div>
    </div>
  );
}

