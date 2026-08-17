import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { Skeleton } from './skeleton';

interface LoadingStateProps extends HTMLAttributes<HTMLDivElement> {
  rows?: number;
  variant?: 'table' | 'card' | 'detail';
}

const LoadingState = forwardRef<HTMLDivElement, LoadingStateProps>(
  ({ className, rows = 5, variant = 'table', ...props }, ref) => {
    if (variant === 'card') {
      return (
        <div ref={ref} className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-4', className)} {...props}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-6">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-32 mb-2" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      );
    }

    if (variant === 'detail') {
      return (
        <div ref={ref} className={cn('space-y-6', className)} {...props}>
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-40" />
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div ref={ref} className={cn('space-y-3', className)} {...props}>
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }
);
LoadingState.displayName = 'LoadingState';

export { LoadingState };
