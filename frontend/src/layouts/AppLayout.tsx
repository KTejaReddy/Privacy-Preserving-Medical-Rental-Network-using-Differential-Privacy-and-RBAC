import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useIdentity } from '../providers/IdentityProvider';
import { usePermission } from '../providers/PermissionProvider';
import { useTheme } from '../providers/ThemeProvider';
import { useNotification } from '../providers/NotificationProvider';
import { ROLES } from '../shared/constants';
import { ModuleRegistry } from '../shared/ModuleRegistry';
import { CommandPalette } from '../components/ui/CommandPalette';
import { DevToolsWidget } from '../components/ui/DevToolsWidget';

import { LogOut } from 'lucide-react';

const LogoutButton: React.FC = () => {
  const { logout } = useIdentity();
  return (
    <button
      onClick={logout}
      className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-red-500 transition-colors px-2 py-1"
      title="Sign Out"
    >
      <LogOut className="w-4 h-4" />
      <span className="hidden sm:block">Sign Out</span>
    </button>
  );
};

const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="text-muted-foreground hover:text-foreground transition-colors duration-200 text-lg"
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
};

export const AppLayout: React.FC = () => {
  const { role } = useIdentity();
  const { hasPermission } = usePermission();
  const { toasts } = useNotification();
  const location = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);

  const getBreadcrumb = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length === 0) return 'Dashboard';
    return parts
      .map(p => p.charAt(0).toUpperCase() + p.slice(1).replace(/-/g, ' '))
      .join(' / ');
  };

  const unreadCount = toasts.length;

  const sections = ['general', 'security', 'settings', 'admin'] as const;

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col shrink-0">
        {/* Brand */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">M</div>
            <div>
              <div className="text-sm font-bold text-foreground leading-none">MediShare</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">Secure Platform v1.0</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {sections.map(section => {
            const items = ModuleRegistry.getNavigation().filter(
              item => item.section === section &&
              (!item.requiredPermission || hasPermission(item.requiredPermission.module, item.requiredPermission.action))
            );
            if (items.length === 0) return null;

            return (
              <div key={section} className="mb-2">
                <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1 mt-4 px-3">
                  {section}
                </div>
                {items.map(item => (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-150 mb-0.5 ${
                        isActive
                          ? 'bg-primary text-primary-foreground font-medium shadow-sm'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      }`
                    }
                  >
                    {item.icon && <span className="opacity-80">{item.icon}</span>}
                    {item.label}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-1">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold uppercase">
              {role.charAt(0)}
            </div>
            <div>
              <div className="text-xs font-medium text-foreground capitalize">{role}</div>
              <div className="text-[10px] text-muted-foreground">Active Session</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card flex items-center justify-between px-5 shrink-0">
          {/* Left: Breadcrumbs */}
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-muted-foreground hidden sm:block">Workspace</span>
            <span className="text-muted-foreground hidden sm:block">/</span>
            <span className="font-medium text-foreground">{getBreadcrumb()}</span>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center space-x-3">
            {/* Search trigger */}
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex text-sm text-muted-foreground hover:text-foreground items-center space-x-2 border border-border px-3 py-1.5 rounded-lg bg-muted/50 hover:bg-muted transition-colors duration-150"
            >
              <span className="text-xs">Search...</span>
              <kbd className="text-[10px] bg-background px-1.5 py-0.5 rounded border border-border font-mono">⌘K</kbd>
            </button>

            {/* Theme toggle */}
            <ThemeToggle />

            {/* Notifications badge */}
            <div className="relative">
              <button
                title={`${unreadCount} active notifications`}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <span className="text-lg">🔔</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>

            {/* Divider */}
            <div className="border-l border-border h-5" />

            <div className="flex items-center space-x-2">
              <LogoutButton />
            </div>
          </div>
        </header>

        {/* Overlays */}
        <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
        <DevToolsWidget />

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6 bg-background relative">
          <div className="container mx-auto max-w-6xl h-full">
            <Outlet />
          </div>
        </main>

        {/* Status Bar */}
        <footer className="h-8 border-t border-border bg-card flex items-center justify-between px-4 text-xs text-muted-foreground shrink-0">
          <div>System Status: <span className="text-green-500 font-medium">Operational</span></div>
          <div>MediShare Secure v1.0.0 (Enterprise)</div>
        </footer>
      </div>
    </div>
  );
};
