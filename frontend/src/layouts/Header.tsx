import { Menu } from 'lucide-react';
import { useSidebar } from '../hooks/useSidebar';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { Breadcrumbs } from './Breadcrumbs';
import { SearchDialog } from './SearchDialog';
import { RoleSwitcher } from './RoleSwitcher';
import { NotificationPopover } from './NotificationPopover';
import { ThemeToggle } from './ThemeToggle';
import { UserAvatar } from './UserAvatar';
import { cn } from '../utils/cn';

export function Header() {
  const { toggle } = useSidebar();
  const { user } = useCurrentUser();

  return (
    <header className="flex items-center justify-between h-14 px-4 border-b border-border bg-background/80 backdrop-blur-sm shrink-0 gap-2">
      {/* Left */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={toggle}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="hidden sm:block">
          <Breadcrumbs />
        </div>
      </div>

      {/* Center */}
      <div className="hidden md:block">
        <SearchDialog />
      </div>

      {/* Right */}
      <div className="flex items-center gap-1.5">
        <div className="md:hidden">
          <SearchDialog />
        </div>
        <div className="hidden sm:block">
          <RoleSwitcher />
        </div>
        <NotificationPopover />
        <ThemeToggle />
        {user && (
          <div
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center border border-border bg-card',
              'cursor-default'
            )}
          >
            <UserAvatar user={user} size="sm" showStatus={false} />
          </div>
        )}
      </div>
    </header>
  );
}
