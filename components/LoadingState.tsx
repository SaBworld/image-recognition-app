/**
 * Loading state component with spinner and optional message
 */

interface LoadingStateProps {
  message?: string;
  progress?: number;
}

export default function LoadingState({ message, progress }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        {progress !== undefined && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-semibold text-blue-600">
              {Math.round(progress)}%
            </span>
          </div>
        )}
      </div>
      {message && (
        <p className="text-gray-600 text-center animate-pulse">{message}</p>
      )}
    </div>
  );
}

