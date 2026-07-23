import { type FC } from 'react';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

const ErrorMessage: FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <div className="mx-auto max-w-md border border-red-800 bg-red-900/20 p-6 text-center" style={{ borderRadius: '3px' }}>
      <div className="mb-3 text-2xl text-red-400">▲</div>
      <p className="mb-4 text-sm text-red-300">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary text-xs">
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
