'use client';

import { useEffect, useRef, useMemo, useState } from 'react';
import { useConversation } from '@elevenlabs/react';

interface RealtimeConversationProps {
  context?: string;
  onEnd?: () => void;
}

export default function RealtimeConversation({ 
  context, 
  onEnd,
}: RealtimeConversationProps) {
  const hasStartedRef = useRef(false);
  const [overrideError, setOverrideError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  
  // Create overrides object with context
  const conversationConfig = useMemo(() => {
    const config: {
      onConnect: () => void;
      onDisconnect: () => void;
      onMessage: (message: unknown) => void;
      onError: (error: unknown) => void;
      overrides?: {
        agent?: {
          prompt?: {
            prompt?: string;
          };
          firstMessage?: string;
        };
      };
    } = {
      onConnect: () => {
        console.log('✅ Connected to ElevenLabs');
      },
      onDisconnect: () => {
        console.log('🔌 Disconnected from ElevenLabs');
      },
      onMessage: (message) => {
        console.log('📨 Message from agent:', message);
      },
      onError: (error) => {
        console.error('❌ Conversation error:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        // Check if it's an override error
        if (error && typeof error === 'object' && 'message' in error) {
          const errorMsg = String(error.message);
          if (errorMsg.includes('override') || errorMsg.includes('Override')) {
            console.error('⚠️ PROMPT OVERRIDE NOT ALLOWED!');
            console.error('📋 Go to ElevenLabs Dashboard → Your Agent → Security Tab');
            console.error('📋 Enable "System prompt" override and save');
            setOverrideError('Prompt overrides not enabled. Enable in agent settings (Security tab).');
          }
        }
      },
    };

    // Add overrides if we have context
    // NOTE: This requires "System prompt" override to be enabled in agent settings
    // If not enabled, the conversation will work without context
    if (context) {
      config.overrides = {
        agent: {
          prompt: {
            prompt: `You are a helpful AI assistant. Here is context about an image the user just captured:

${context}

Use this information to answer the user's questions about the image. Be conversational and helpful.`,
          },
        },
      };
      console.log('🔧 Attempting conversation with context override');
      console.log('⚠️ If connection fails, enable "System prompt" override in agent settings');
    }

    return config;
  }, [context]);
  
  const conversation = useConversation(conversationConfig);

  // Start conversation when context is available
  useEffect(() => {
    const startConversation = async () => {
      if (context && !hasStartedRef.current && conversation.status !== 'connected') {
        hasStartedRef.current = true;
        
        try {
          console.log('🎯 Starting conversation with agent...');
          
          // Get signed URL from our API (without overrides)
          const response = await fetch('/api/elevenlabs/webrtc-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          });

          if (!response.ok) {
            throw new Error('Failed to get signed URL');
          }

          const { signedUrl } = await response.json();
          
          // Start conversation with signed URL (overrides come from hook config)
          await conversation.startSession({
            signedUrl: signedUrl,
          });
          
          console.log('🎤 Conversation started with context override');
        } catch (error) {
          console.error('Failed to start conversation:', error);
          hasStartedRef.current = false;
        }
      }
    };

    startConversation();
  }, [context, conversation]);

  const handleEnd = () => {
    console.log('🛑 Ending conversation');
    conversation.endSession();
    hasStartedRef.current = false;
    if (onEnd) {
      onEnd();
    }
  };

  const isConnected = conversation.status === 'connected';
  const isConnecting = conversation.status === 'connecting';
  const isSpeaking = conversation.isSpeaking;

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Override Error Warning */}
      {overrideError && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-800 mb-1">Configuration Required</h3>
              <p className="text-sm text-yellow-700">{overrideError}</p>
              <p className="text-xs text-yellow-600 mt-2">
                Go to ElevenLabs Dashboard → Your Agent → Security tab → Enable &quot;System prompt&quot; override
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Status Display */}
      <div className="mb-6">
        <div className="flex items-center justify-center gap-3 mb-4">
          {isConnected ? (
            <>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-600 font-medium">Connected</span>
            </>
          ) : isConnecting ? (
            <>
              <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
              <span className="text-yellow-600">Connecting...</span>
            </>
          ) : (
            <>
              <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
              <span className="text-gray-600">Disconnected</span>
            </>
          )}
        </div>

        {isSpeaking && (
          <div className="flex items-center justify-center gap-2 text-blue-600">
            <svg className="w-5 h-5 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd"/>
            </svg>
            <span>Agent is speaking...</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-4 justify-center">
        {isConnected ? (
          <>
            <button
              onClick={() => {
                const newMuted = !isMuted;
                setIsMuted(newMuted);
                conversation.setVolume({ volume: newMuted ? 0 : 1 });
              }}
              className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${
                isMuted
                  ? 'bg-red-600 text-white hover:bg-red-700' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {isMuted ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                  Unmute
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                  Volume On
                </>
              )}
            </button>

            <button
              onClick={handleEnd}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              End Conversation
            </button>
          </>
        ) : isConnecting ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Starting conversation...</p>
          </div>
        ) : null}
      </div>

      {/* Instructions */}
      <div className="mt-6 text-center text-sm text-gray-600">
        <p>💬 Speak naturally with the AI agent</p>
        <p className="mt-1">The agent has context about your image and can answer questions</p>
      </div>
    </div>
  );
}
