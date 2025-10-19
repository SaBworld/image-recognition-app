/**
 * Custom hook for camera capture functionality
 */

import { useState, useCallback, useEffect } from "react";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";

export function useCamera() {
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isNative, setIsNative] = useState(false);

  /**
   * Checks if running on Capacitor (native mobile)
   * Set after component mounts to avoid hydration mismatch
   */
  useEffect(() => {
    const checkNative = typeof window !== "undefined" && (window as unknown as { Capacitor?: unknown }).Capacitor !== undefined;
    setIsNative(checkNative);
  }, []);

  /**
   * Captures image from camera (mobile) or file upload (web)
   */
  const captureImage = useCallback(async () => {
    setIsCapturing(true);
    setError(null);

    try {
      if (isNative) {
        // Use Capacitor Camera plugin for native apps
        const photo = await Camera.getPhoto({
          resultType: CameraResultType.Base64,
          source: CameraSource.Camera,
          quality: 90,
        });

        if (photo.base64String) {
          setImage(`data:image/jpeg;base64,${photo.base64String}`);
        }
      } else {
        // Fallback: trigger file input for web
        // This will be handled by a file input element
        setError("Please use the upload button on web");
      }
    } catch (err) {
      console.error("Error capturing image:", err);
      setError(err instanceof Error ? err.message : "Failed to capture image");
    } finally {
      setIsCapturing(false);
    }
  }, [isNative]);

  /**
   * Uploads image from file system
   */
  const uploadImage = useCallback(async (file: File) => {
    setIsCapturing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImage(result);
        setIsCapturing(false);
      };
      reader.onerror = () => {
        setError("Failed to read file");
        setIsCapturing(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Error uploading image:", err);
      setError(err instanceof Error ? err.message : "Failed to upload image");
      setIsCapturing(false);
    }
  }, []);

  /**
   * Clears the current image
   */
  const clearImage = useCallback(() => {
    setImage(null);
    setError(null);
  }, []);

  return {
    image,
    error,
    isCapturing,
    captureImage,
    uploadImage,
    clearImage,
    isNative,
  };
}
