import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, X, Eye } from 'lucide-react';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { ROLES } from '../config/roles';
import { cn } from '../utils/cn';

export function DemoBanner() {
  const [visible, setVisible] = useState(true);
  const { user } = useCurrentUser();

  useEffect(() => {
    setVisible(true);
  }, [user?.role]);

  const currentRole = ROLES.find((r) => r.id === user?.role);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden shrink-0"
        >
          <div className="flex items-center justify-between px-4 py-1.5 bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-500/10 border-b border-amber-500/20">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/15 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 shrink-0">
                <Shield className="w-2.5 h-2.5" />
                Demo Mode
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground/80">
                <Eye className="w-3 h-3" />
                Signed in as{' '}
                <span
                  className={cn(
                    'font-medium text-foreground/80',
                    currentRole?.color && `text-${currentRole.color}-600 dark:text-${currentRole.color}-400`
                  )}
                >
                  {currentRole?.label ?? user?.role}
                </span>
                <span className="text-muted-foreground/40">|</span>
                Authentication is disabled for demo purposes
              </span>
              <span className="sm:hidden text-[11px] text-muted-foreground/70">
                {currentRole?.label} &middot; Demo
              </span>
            </div>
            <button
              onClick={() => setVisible(false)}
              className="flex items-center justify-center w-5 h-5 rounded text-muted-foreground/50 hover:text-foreground hover:bg-amber-500/10 transition-colors shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
