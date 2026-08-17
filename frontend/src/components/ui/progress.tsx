import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'default' | 'lg';
  showLabel?: boolean;
}

const variantClasses = {
  default: 'bg-blue-600',
  success: 'bg-emerald-600',
  warning: 'bg-amber-500',
  danger: 'bg-red-600',
};

const sizeClasses = {
  sm: 'h-1.5',
  default: 'h-2.5',
  lg: 'h-4',
};

const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, max = 100, variant = 'default', size = 'default', showLabel = false, ...props }, ref) => {
    const percent = Math.min(Math.max((value / max) * 100, 0), 100);

    return (
      <div className="w-full">
        <div
          ref={ref}
          className={cn('w-full overflow-hidden rounded-full bg-gray-200', sizeClasses[size], className)}
          {...props}
        >
          <div
            className={cn('h-full rounded-full transition-all duration-500 ease-out', variantClasses[variant])}
            style={{ width: `${percent}%` }}
          />
        </div>
        {showLabel && (
          <p className="mt-1 text-right text-xs text-gray-500">{Math.round(percent)}%</p>
        )}
      </div>
    );
  }
);
Progress.displayName = 'Progress';

export { Progress };
