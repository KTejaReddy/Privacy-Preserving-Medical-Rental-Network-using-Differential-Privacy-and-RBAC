import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

const Switch = forwardRef<HTMLInputElement, SwitchProps>(({ className, label, id, ...props }, ref) => {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2">
      <div className="relative">
        <input
          type="checkbox"
          id={id}
          ref={ref}
          className="peer sr-only"
          {...props}
        />
        <div className={cn(
          'h-6 w-11 rounded-full border-2 border-gray-300 bg-gray-200 transition-colors peer-checked:border-blue-600 peer-checked:bg-blue-600 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
          className
        )} />
        <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
      </div>
      {label && <span className="text-sm text-gray-700">{label}</span>}
    </label>
  );
});
Switch.displayName = 'Switch';

export { Switch };
