import type { User } from '../types';
import { cn } from '../utils/cn';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getColorClass(name: string): string {
  const colors = [
    'bg-blue-500 text-white',
    'bg-emerald-500 text-white',
    'bg-violet-500 text-white',
    'bg-amber-500 text-white',
    'bg-rose-500 text-white',
    'bg-cyan-500 text-white',
    'bg-pink-500 text-white',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

interface UserAvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  showStatus?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
};

const statusSizeMap = {
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
};

export function UserAvatar({ user, size = 'md', showStatus = true, className }: UserAvatarProps) {
  const hasImage = user.avatarUrl && user.avatarUrl.length > 0;

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      {hasImage ? (
        <img
          src={user.avatarUrl}
          alt={user.fullName}
          className={cn('rounded-full object-cover', sizeMap[size])}
        />
      ) : (
        <div
          className={cn(
            'rounded-full flex items-center justify-center font-medium',
            sizeMap[size],
            getColorClass(user.fullName)
          )}
        >
          {getInitials(user.fullName)}
        </div>
      )}
      {showStatus && (
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-background',
            statusSizeMap[size],
            user.isActive ? 'bg-emerald-500' : 'bg-muted-foreground'
          )}
        />
      )}
    </div>
  );
}
