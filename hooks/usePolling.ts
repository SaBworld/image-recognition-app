/**
 * Custom hook for polling mechanism with exponential backoff
 */

import { useState, useCallback, useRef, useEffect } from "react";

interface PollingOptions {
  interval?: number; // Initial interval in milliseconds
  maxInterval?: number; // Maximum interval in milliseconds
  maxAttempts?: number; // Maximum number of attempts
}

export function usePolling<T>(pollFunction: () => Promise<T>, shouldStop: (data: T) => boolean, options: PollingOptions = {}) {
  const { interval = 2000, maxInterval = 10000, maxAttempts = 30 } = options;

  const [data, setData] = useState<T | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentIntervalRef = useRef(interval);
  const attemptsRef = useRef(0);

  /**
   * Cleans up polling timeout
   */
  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  /**
   * Performs a single poll
   */
  const poll = useCallback(async () => {
    try {
      const result = await pollFunction();
      setData(result);
      attemptsRef.current += 1;
      setAttempts(attemptsRef.current);

      if (shouldStop(result)) {
        setIsPolling(false);
        cleanup();
        return;
      }

      if (attemptsRef.current >= maxAttempts) {
        setError("Maximum polling attempts reached");
        setIsPolling(false);
        cleanup();
        return;
      }

      // Exponential backoff
      currentIntervalRef.current = Math.min(currentIntervalRef.current * 1.5, maxInterval);

      timeoutRef.current = setTimeout(poll, currentIntervalRef.current);
    } catch (err) {
      console.error("Polling error:", err);
      setError(err instanceof Error ? err.message : "Polling failed");
      setIsPolling(false);
      cleanup();
    }
  }, [pollFunction, shouldStop, maxAttempts, maxInterval, cleanup]);

  /**
   * Starts polling
   */
  const startPolling = useCallback(() => {
    setIsPolling(true);
    setError(null);
    setData(null);
    attemptsRef.current = 0;
    setAttempts(0);
    currentIntervalRef.current = interval;
    poll();
  }, [interval, poll]);

  /**
   * Stops polling
   */
  const stopPolling = useCallback(() => {
    setIsPolling(false);
    cleanup();
  }, [cleanup]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    data,
    isPolling,
    error,
    attempts,
    startPolling,
    stopPolling,
  };
}
