import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

const Skeleton = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('animate-pulse rounded-md bg-gray-200', className)} {...props} />
));
Skeleton.displayName = 'Skeleton';

export { Skeleton };
