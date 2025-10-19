/**
 * Camera capture component with fallback to file upload
 */

'use client';

import { useRef } from 'react';
import { useCamera } from '@/hooks/useCamera';
import LoadingState from './LoadingState';

interface CameraCaptureProps {
  onImageCapture: (image: string) => void;
}

export default function CameraCapture({ onImageCapture }: CameraCaptureProps) {
  const { image, error, isCapturing, captureImage, uploadImage, isNative } =
    useCamera();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadImage(file);
    }
  };

  const handleCaptureClick = () => {
    if (isNative) {
      captureImage();
    } else {
      fileInputRef.current?.click();
    }
  };

  // Trigger callback when image is captured
  if (image && !isCapturing) {
    setTimeout(() => onImageCapture(image), 0);
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
        Capture or Upload Image
      </h2>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {isCapturing ? (
        <LoadingState message="Capturing image..." />
      ) : !image ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleCaptureClick}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              {isNative ? 'Take Photo' : 'Choose Image'}
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="text-center text-gray-500 text-sm">
            {isNative
              ? 'Tap the button to open your camera'
              : 'Click to select an image from your device'}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative rounded-lg overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt="Captured"
              className="w-full h-auto max-h-96 object-contain bg-gray-100"
            />
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
                window.location.reload();
              }}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Retake
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

