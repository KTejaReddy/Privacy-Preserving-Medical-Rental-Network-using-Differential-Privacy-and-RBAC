import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

type ThemeOption = 'light' | 'dark' | 'system';

const themes: { key: ThemeOption; icon: typeof Sun; label: string }[] = [
  { key: 'light', icon: Sun, label: 'Light' },
  { key: 'dark', icon: Moon, label: 'Dark' },
  { key: 'system', icon: Monitor, label: 'System' },
];

const themeSequence: ThemeOption[] = ['light', 'dark', 'system'];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [hovered, setHovered] = useState(false);

  const currentIcon = themes.find((t) => t.key === theme)?.icon ?? Sun;
  const IconComponent = currentIcon;

  const cycleTheme = () => {
    const idx = themeSequence.indexOf(theme as ThemeOption);
    const next = themeSequence[(idx + 1) % themeSequence.length];
    setTheme(next);
  };

  return (
    <div className="relative">
      <button
        onClick={cycleTheme}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
        aria-label={`Theme: ${theme}`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={theme}
            initial={{ y: -8, opacity: 0, rotate: -90 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: 8, opacity: 0, rotate: 90 }}
            transition={{ duration: 0.2 }}
          >
            <IconComponent className="w-4 h-4 text-foreground" />
          </motion.div>
        </AnimatePresence>
      </button>
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 translate-y-full px-2 py-1 rounded-md bg-popover border border-border text-xs text-popover-foreground shadow-lg whitespace-nowrap z-50"
          >
            {theme.charAt(0).toUpperCase() + theme.slice(1)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
