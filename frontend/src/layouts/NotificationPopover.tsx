import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Settings,
  Shield,
  Wrench,
  Package,
  Lock,
  Calendar,
  CheckCheck,
  Trash2,
  ExternalLink,
  type LucideIcon,
} from 'lucide-react';
import { useNotification } from '../hooks/useNotification';
import { formatDate } from '../utils/formatters';
import { cn } from '../utils/cn';
import type { Notification } from '../types';

const typeConfig: Record<
  Notification['type'],
  { icon: LucideIcon; color: string; bg: string }
> = {
  system: { icon: Settings, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  security: { icon: Shield, color: 'text-red-500', bg: 'bg-red-500/10' },
  maintenance: { icon: Wrench, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  inventory: { icon: Package, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  privacy: { icon: Lock, color: 'text-violet-500', bg: 'bg-violet-500/10' },
  rental: { icon: Calendar, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
};

export function NotificationPopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotifications } =
    useNotification();
  const [animatingIds, setAnimatingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAllRead = () => {
    markAllAsRead();
  };

  const handleClear = () => {
    const ids = notifications.map((n) => n.id);
    setAnimatingIds(new Set(ids));
    setTimeout(() => {
      clearNotifications();
      setAnimatingIds(new Set());
    }, 300);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <Bell className="w-4 h-4 text-foreground" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4.5 h-4.5 flex items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground ring-2 ring-background">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-1.5 w-80 sm:w-96 bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50 origin-top-right"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
              <div>
                <p className="text-sm font-semibold text-foreground">Notifications</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {unreadCount > 0
                    ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
                    : 'No unread notifications'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-primary hover:bg-primary/10 transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={handleClear}
                    className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                    <Bell className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium text-foreground">All clear</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    No notifications yet
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {notifications.map((n) => {
                    const cfg = typeConfig[n.type];
                    const isAnimating = animatingIds.has(n.id);
                    return (
                      <motion.div
                        key={n.id}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={
                          isAnimating
                            ? { opacity: 0, height: 0, x: 50 }
                            : { opacity: 1, height: 'auto', x: 0 }
                        }
                        exit={{ opacity: 0, height: 0, x: 50 }}
                        transition={{ duration: 0.2 }}
                        className={cn(
                          'flex gap-3 px-4 py-3 cursor-pointer transition-colors border-b border-border/50 last:border-0',
                          n.isRead ? 'hover:bg-accent/30' : 'bg-accent/20 hover:bg-accent/40'
                        )}
                        onClick={() => markAsRead(n.id)}
                      >
                        <div
                          className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                            cfg.bg
                          )}
                        >
                          <cfg.icon className={cn('w-4 h-4', cfg.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={cn(
                                'text-sm leading-snug',
                                n.isRead ? 'text-foreground/80' : 'text-foreground font-medium'
                              )}
                            >
                              {n.title}
                            </p>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-muted-foreground/60 mt-1">
                            {formatDate(n.createdAt, 'relative')}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 border-t border-border text-xs font-medium text-primary hover:bg-accent/40 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View all notifications
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
