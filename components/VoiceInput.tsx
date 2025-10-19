/**
 * Voice input component with auto-listen and manual text input
 */

'use client';

import { useState, useEffect } from 'react';
import { useVoiceInput } from '@/hooks/useVoiceInput';

interface VoiceInputProps {
  onInput: (text: string) => void;
  autoListen?: boolean;
  placeholder?: string;
}

export default function VoiceInput({
  onInput,
  autoListen = false,
  placeholder = 'Ask a question...',
}: VoiceInputProps) {
  const {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    clearTranscript,
  } = useVoiceInput();
  const [textInput, setTextInput] = useState('');
  const [hasAutoListened, setHasAutoListened] = useState(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isListening) {
        stopListening();
      }
    };
  }, [isListening, stopListening]);

  // Auto-listen on mount if enabled
  useEffect(() => {
    if (autoListen && !hasAutoListened) {
      setHasAutoListened(true);
      const timer = setTimeout(startListening, 500);
      return () => clearTimeout(timer);
    }
  }, [autoListen, hasAutoListened, startListening]);

  // Handle transcript changes
  useEffect(() => {
    if (transcript) {
      onInput(transcript);
      clearTranscript();
    }
  }, [transcript, onInput, clearTranscript]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      onInput(textInput);
      setTextInput('');
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
        Ask a Question
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <div className="space-y-4">
        {/* Voice Input */}
        <div className="flex items-center justify-center">
          <button
            onClick={handleMicClick}
            className={`p-6 rounded-full transition-all duration-200 ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white shadow-lg`}
            title={isListening ? 'Stop listening' : 'Start listening'}
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isListening ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              )}
            </svg>
          </button>
        </div>

        {isListening && (
          <p className="text-center text-sm text-blue-600 animate-pulse">
            Listening...
          </p>
        )}

        <div className="text-center text-gray-500 text-sm">or</div>

        {/* Text Input */}
        <form onSubmit={handleTextSubmit} className="flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={placeholder}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={!textInput.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors duration-200"
          >
            Send
          </button>
        </form>
      </div>

      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>Try saying:</p>
        <p>&quot;What do you see&quot; • &quot;Tell me where is [object]&quot;</p>
      </div>
    </div>
  );
}

