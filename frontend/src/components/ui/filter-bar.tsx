import { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { SearchInput } from './search-input';
import { Button } from './button';
import { RotateCcw } from 'lucide-react';

interface FilterBarProps extends HTMLAttributes<HTMLDivElement> {
  search?: {
    value: string;
    onChange: (value: string) => void;
    onClear: () => void;
    placeholder?: string;
  };
  filters?: ReactNode;
  onReset?: () => void;
}

const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(
  ({ className, search, filters, onReset, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center', className)}
        {...props}
      >
        {search && (
          <div className="sm:w-72">
            <SearchInput
              value={search.value}
              onChange={(e) => search.onChange(e.target.value)}
              onClear={search.onClear}
              placeholder={search.placeholder || 'Search...'}
            />
          </div>
        )}
        {filters && <div className="flex flex-1 flex-wrap items-center gap-2">{filters}</div>}
        {onReset && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        )}
      </div>
    );
  }
);
FilterBar.displayName = 'FilterBar';

export { FilterBar };
