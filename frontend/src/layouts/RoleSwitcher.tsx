import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Check,
  UserRound,
  Store,
  Building2,
  UserCog,
  Eye,
  Settings,
  Crown,
  type LucideIcon,
} from 'lucide-react';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { ROLES, type RoleId } from '../config/roles';
import { cn } from '../utils/cn';

const roleIcons: Record<RoleId, LucideIcon> = {
  patient: UserRound,
  vendor: Store,
  hospital: Building2,
  staff: UserCog,
  auditor: Eye,
  admin: Settings,
  super_admin: Crown,
};

const roleColorMap: Record<string, string> = {
  blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  green: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
  purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
  cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  red: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
};

const dotColorMap: Record<string, string> = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  purple: 'bg-purple-500',
  orange: 'bg-orange-500',
  cyan: 'bg-cyan-500',
  red: 'bg-red-500',
  amber: 'bg-amber-500',
};

export function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { user, switchRole } = useCurrentUser();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!user) return null;

  const currentRole = ROLES.find((r) => r.id === user.role);
  const RoleIcon = roleIcons[user.role];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
      >
        <div
          className={cn(
            'w-7 h-7 rounded-full flex items-center justify-center border',
            roleColorMap[currentRole?.color ?? 'blue']
          )}
        >
          <RoleIcon className="w-3.5 h-3.5" />
        </div>
        <div className="text-left hidden sm:block">
          <div className="text-xs font-medium text-foreground leading-tight">{user.fullName}</div>
          <div className="text-[10px] text-muted-foreground leading-tight">{currentRole?.label}</div>
        </div>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-muted-foreground transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-1.5 w-72 bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50 origin-top-right"
          >
            <div className="px-4 py-3 border-b border-border bg-muted/40">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Switch Role
              </p>
              <p className="text-xs text-muted-foreground/70 mt-0.5">
                Demo mode &mdash; instant role switching
              </p>
            </div>
            <div className="py-1 max-h-72 overflow-y-auto">
              {ROLES.map((role) => {
                const Icon = roleIcons[role.id];
                const isActive = user.role === role.id;
                return (
                  <button
                    key={role.id}
                    onClick={() => {
                      switchRole(role.id);
                      setOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-start gap-3 px-3 py-2.5 text-left transition-colors',
                      isActive
                        ? 'bg-accent/40'
                        : 'hover:bg-accent/30'
                    )}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border',
                        roleColorMap[role.color]
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'text-sm font-medium',
                            isActive ? 'text-foreground' : 'text-foreground/80'
                          )}
                        >
                          {role.label}
                        </span>
                        {isActive && (
                          <span className="ml-auto flex items-center gap-1 text-[10px] font-medium text-primary uppercase tracking-wider">
                            <Check className="w-3 h-3" />
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                        {role.description}
                      </p>
                    </div>
                    <div
                      className={cn(
                        'w-1.5 h-1.5 rounded-full mt-2 shrink-0',
                        dotColorMap[role.color]
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
