/**
 * Hook for managing real-time voice conversations with ElevenLabs Conversational AI
 * Uses WebSocket with PCM audio streaming
 */

import { useState, useCallback, useRef, useEffect } from "react";

interface ConversationStatus {
  isConnected: boolean;
  isAgentSpeaking: boolean;
  isMuted: boolean;
  error: string | null;
}

export function useElevenLabsConversation() {
  const [status, setStatus] = useState<ConversationStatus>({
    isConnected: false,
    isAgentSpeaking: false,
    isMuted: false,
    error: null,
  });

  const webSocketRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const isConnectingRef = useRef(false);

  /**
   * Start a real-time conversation with the agent
   */
  const startConversation = useCallback(async (context?: string) => {
    // Prevent multiple simultaneous connection attempts
    if (isConnectingRef.current) {
      console.warn("⚠️ Connection already in progress, ignoring duplicate request");
      return;
    }

    // If already connected, don't reconnect
    if (webSocketRef.current && webSocketRef.current.readyState === WebSocket.OPEN) {
      console.warn("⚠️ Already connected, ignoring request");
      return;
    }

    isConnectingRef.current = true;

    try {
      console.log("🎯 Starting new conversation...");
      setStatus((prev) => ({ ...prev, error: null }));

      // Get WebSocket signed URL from our API
      const response = await fetch("/api/elevenlabs/webrtc-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context }),
      });

      if (!response.ok) {
        throw new Error("Failed to get signed URL");
      }

      const { signedUrl } = await response.json();

      // Get user's microphone access
      console.log("🎤 Requesting microphone access...");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
          channelCount: 1,
        },
      });
      audioStreamRef.current = stream;

      // Create audio context for processing
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass({
        sampleRate: 16000,
      });

      console.log("🔊 Audio context created, sample rate:", audioContextRef.current.sampleRate);

      // Connect to WebSocket
      console.log("🔌 Connecting to WebSocket...");
      const ws = new WebSocket(signedUrl);
      webSocketRef.current = ws;

      ws.onopen = async () => {
        console.log("✅ WebSocket connected");
        setStatus((prev) => ({ ...prev, isConnected: true }));
        isConnectingRef.current = false;

        // We'll send context as a text message after metadata is received
        // Don't try to override the agent's prompt configuration

        // Set up audio processing to capture PCM data
        const source = audioContextRef.current!.createMediaStreamSource(stream);
        const processor = audioContextRef.current!.createScriptProcessor(2048, 1, 1);

        source.connect(processor);
        processor.connect(audioContextRef.current!.destination);

        let audioChunkCount = 0;
        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            // Get PCM data from audio buffer
            const inputData = e.inputBuffer.getChannelData(0);

            // Convert float32 PCM to int16 PCM
            const pcm16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              const s = Math.max(-1, Math.min(1, inputData[i]));
              pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }

            // Convert to base64
            const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)));

            audioChunkCount++;
            if (audioChunkCount % 50 === 0) {
              console.log(`🎤 Sent ${audioChunkCount} PCM audio chunks`);
            }

            ws.send(
              JSON.stringify({
                user_audio_chunk: base64,
              })
            );
          }
        };

        console.log("🎤 Started sending PCM audio");
      };

      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log("📨 Message type:", message.type);

          switch (message.type) {
            case "conversation_initiation_metadata":
              console.log("📥 Conversation metadata:", message.conversation_initiation_metadata_event);

              // Send context as text message after initialization
              if (context && ws.readyState === WebSocket.OPEN) {
                console.log("📤 Sending initial context to agent");
                ws.send(
                  JSON.stringify({
                    type: "text_input_event",
                    user_text_input: context,
                  })
                );
              }
              break;

            case "audio":
              // Receive PCM audio from agent
              console.log("🔊 Received audio chunk from agent");
              if (message.audio_event && message.audio_event.audio_base_64 && audioContextRef.current) {
                try {
                  // Decode base64 PCM data
                  const audioData = atob(message.audio_event.audio_base_64);
                  const pcm16 = new Int16Array(audioData.length / 2);

                  for (let i = 0; i < pcm16.length; i++) {
                    const byte1 = audioData.charCodeAt(i * 2);
                    const byte2 = audioData.charCodeAt(i * 2 + 1);
                    pcm16[i] = byte1 | (byte2 << 8);
                  }

                  // Convert int16 to float32
                  const float32 = new Float32Array(pcm16.length);
                  for (let i = 0; i < pcm16.length; i++) {
                    float32[i] = pcm16[i] / (pcm16[i] < 0 ? 0x8000 : 0x7fff);
                  }

                  // Create audio buffer and play
                  const audioBuffer = audioContextRef.current.createBuffer(1, float32.length, 16000);
                  audioBuffer.getChannelData(0).set(float32);

                  const source = audioContextRef.current.createBufferSource();
                  source.buffer = audioBuffer;
                  source.connect(audioContextRef.current.destination);
                  source.start();

                  console.log("🔊 Playing audio from agent");
                  setStatus((prev) => ({ ...prev, isAgentSpeaking: true }));

                  source.onended = () => {
                    setStatus((prev) => ({ ...prev, isAgentSpeaking: false }));
                  };
                } catch (err) {
                  console.error("❌ Error decoding/playing audio:", err);
                }
              }
              break;

            case "agent_response":
              console.log("📥 Agent response");
              break;

            case "ping":
              // Respond to ping
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: "pong", event_id: message.ping_event?.event_id }));
              }
              break;

            case "interruption":
              console.log("⚠️ Agent interrupted");
              setStatus((prev) => ({ ...prev, isAgentSpeaking: false }));
              break;

            default:
              console.log("📥 Unknown message type:", message.type);
          }
        } catch (err) {
          console.error("Error processing WebSocket message:", err);
          console.error("Raw event data:", event.data);
        }
      };

      ws.onerror = (error) => {
        console.error("❌ WebSocket error:", error);
        isConnectingRef.current = false;
        setStatus((prev) => ({
          ...prev,
          error: "WebSocket connection failed",
          isConnected: false,
        }));
      };

      ws.onclose = (event) => {
        console.log("🔌 WebSocket closed:", event.code, event.reason);
        setStatus((prev) => ({ ...prev, isConnected: false }));
      };
    } catch (error) {
      console.error("Error starting conversation:", error);
      isConnectingRef.current = false;
      setStatus((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : "Failed to start conversation",
        isConnected: false,
      }));
    }
  }, []);

  /**
   * End the conversation and cleanup
   */
  const endConversation = useCallback(() => {
    console.log("🛑 Ending conversation and cleaning up...");

    // Reset connection flag
    isConnectingRef.current = false;

    // Close WebSocket
    if (webSocketRef.current) {
      webSocketRef.current.close();
      webSocketRef.current = null;
    }

    // Stop audio tracks
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setStatus({
      isConnected: false,
      isAgentSpeaking: false,
      isMuted: false,
      error: null,
    });

    console.log("🔇 Conversation ended");
  }, []);

  /**
   * Toggle microphone mute
   */
  const toggleMute = useCallback(() => {
    if (audioStreamRef.current) {
      const audioTrack = audioStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setStatus((prev) => ({ ...prev, isMuted: !audioTrack.enabled }));
      }
    }
  }, []);

  /**
   * Send a text message to the agent
   */
  const sendMessage = useCallback((message: string) => {
    if (webSocketRef.current && webSocketRef.current.readyState === WebSocket.OPEN) {
      webSocketRef.current.send(
        JSON.stringify({
          type: "text",
          text: message,
        })
      );
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endConversation();
    };
  }, [endConversation]);

  return {
    status,
    startConversation,
    endConversation,
    toggleMute,
    sendMessage,
  };
}
