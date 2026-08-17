import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { AlertTriangle } from 'lucide-react';
import { Button } from './button';

interface ErrorStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  ({ className, title = 'Something went wrong', message = 'An unexpected error occurred. Please try again.', onRetry, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('flex flex-col items-center justify-center py-16 text-center', className)}
        {...props}
      >
        <div className="mb-4 rounded-full bg-red-100 p-4 text-red-600">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="mt-2 max-w-sm text-sm text-gray-500">{message}</p>
        {onRetry && (
          <Button onClick={onRetry} variant="outline" className="mt-6">
            Try Again
          </Button>
        )}
      </div>
    );
  }
);
ErrorState.displayName = 'ErrorState';

export { ErrorState };
