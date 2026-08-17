import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'sm' | 'default' | 'lg';
}

const sizeMap = {
  sm: 'h-8 w-8 text-xs',
  default: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
};

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(({ className, src, alt, fallback, size = 'default', ...props }, ref) => {
  const initials = fallback || (alt ? alt.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?');

  return (
    <div
      ref={ref}
      className={cn('relative inline-flex items-center justify-center rounded-full bg-gray-200 font-medium text-gray-600', sizeMap[size], className)}
      {...props}
    >
      {src ? (
        <img src={src} alt={alt} className="h-full w-full rounded-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
});
Avatar.displayName = 'Avatar';

export { Avatar };
