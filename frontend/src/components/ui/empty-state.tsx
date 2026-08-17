import { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Inbox } from 'lucide-react';
import { Button } from './button';

interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: { label: string; onClick: () => void };
}

const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, title = 'No data found', description = 'There are no items to display at this moment.', icon, action, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('flex flex-col items-center justify-center py-16 text-center', className)}
        {...props}
      >
        <div className="mb-4 text-gray-300">
          {icon || <Inbox className="h-16 w-16" />}
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="mt-2 max-w-sm text-sm text-gray-500">{description}</p>
        {action && (
          <Button onClick={action.onClick} className="mt-6">
            {action.label}
          </Button>
        )}
      </div>
    );
  }
);
EmptyState.displayName = 'EmptyState';

export { EmptyState };
