import { type FC } from 'react';

const LoadingSpinner: FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'h-5 w-5',
    md: 'h-10 w-10',
    lg: 'h-16 w-16',
  };

  return (
    <div className={`flex items-center justify-center py-12 ${className}`}>
      <div className="relative" style={{ width: sizeClasses[size].split(' ')[0], height: sizeClasses[size].split(' ')[1] }}>
        <svg
          className={`animate-spin text-gold ${sizeClasses[size]}`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-15" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path
            className="opacity-90"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      </div>
    </div>
  );
};

export default LoadingSpinner;
