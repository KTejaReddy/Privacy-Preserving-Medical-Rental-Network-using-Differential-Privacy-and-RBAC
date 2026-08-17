import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Command,
  Stethoscope,
  UserRound,
  CalendarCheck,
  Building2,
  ArrowRight,
  Sparkles,
  LayoutDashboard,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useMockData } from '../hooks/useMockData';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: LucideIcon;
  href: string;
  keywords: string[];
}

interface SearchCategory {
  name: string;
  icon: LucideIcon;
  results: SearchResult[];
}

function highlightMatch(text: string, query: string) {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="bg-primary/20 text-foreground rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

const quickActions = [
  { id: 'new-rental', label: 'Create new rental', icon: CalendarCheck, href: '/rentals/new' },
  { id: 'add-equipment', label: 'Add equipment', icon: Stethoscope, href: '/equipment/new' },
  { id: 'audit-report', label: 'Generate audit report', icon: Shield, href: '/audits/report' },
  { id: 'analytics', label: 'View analytics', icon: LayoutDashboard, href: '/analytics' },
];

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { equipment, rentals, patients, hospitals } = useMockData();

  const categories: SearchCategory[] = useMemo(() => {
    const results: SearchCategory[] = [];
    const q = query.toLowerCase().trim();

    if (!q) return results;

    const eqResults = equipment
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.manufacturer.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .map((e) => ({
        id: e.id,
        title: e.name,
        description: `${e.manufacturer} - ${e.category} (${e.status})`,
        category: 'Equipment',
        icon: Stethoscope,
        href: `/equipment/${e.id}`,
        keywords: [e.category, e.manufacturer],
      }));
    if (eqResults.length > 0) {
      results.push({ name: 'Equipment', icon: Stethoscope, results: eqResults });
    }

    const rentalResults = rentals
      .filter(
        (r) =>
          r.equipmentName.toLowerCase().includes(q) ||
          r.patientName.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .map((r) => ({
        id: r.id,
        title: r.equipmentName,
        description: `${r.patientName} - ${r.status} (${r.hospitalName})`,
        category: 'Rentals',
        icon: CalendarCheck,
        href: `/rentals/${r.id}`,
        keywords: [r.patientName, r.hospitalName],
      }));
    if (rentalResults.length > 0) {
      results.push({ name: 'Rentals', icon: CalendarCheck, results: rentalResults });
    }

    const patientResults = (patients as Array<{ id: string; name: string; primaryPhysician: string; bloodType: string }>)
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) || p.primaryPhysician.toLowerCase().includes(q) || p.bloodType.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        title: p.name,
        description: `Physician: ${p.primaryPhysician}`,
        category: 'Patients',
        icon: UserRound,
        href: `/patients/${p.id}`,
        keywords: [p.primaryPhysician, p.bloodType],
      }));
    if (patientResults.length > 0) {
      results.push({ name: 'Patients', icon: UserRound, results: patientResults });
    }

    const hospitalResults = (hospitals as Array<{ id: string; name: string; address: string; type: string }>)
      .filter(
        (h) =>
          h.name.toLowerCase().includes(q) || h.address.toLowerCase().includes(q) || h.type.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .map((h) => ({
        id: h.id,
        title: h.name,
        description: h.address,
        category: 'Hospitals',
        icon: Building2,
        href: `/hospitals/${h.id}`,
        keywords: [h.address, h.type],
      }));
    if (hospitalResults.length > 0) {
      results.push({ name: 'Hospitals', icon: Building2, results: hospitalResults });
    }

    return results;
  }, [query, equipment, rentals, patients, hospitals]);

  const allResults = useMemo(
    () => categories.flatMap((c) => c.results),
    [categories]
  );

  const totalItems = allResults.length + quickActions.length;

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, totalItems - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        e.preventDefault();
        if (selectedIndex < allResults.length) {
          navigate(allResults[selectedIndex].href);
        } else {
          const action = quickActions[selectedIndex - allResults.length];
          if (action) navigate(action.href);
        }
        setOpen(false);
      }
    },
    [selectedIndex, allResults, navigate, totalItems]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (listRef.current && selectedIndex >= 0) {
      const items = listRef.current.querySelectorAll('[data-search-item]');
      items[selectedIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  return (
    <>
      {/* Trigger */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 w-48 lg:w-64 rounded-lg border border-border bg-card hover:bg-accent/50 text-muted-foreground text-xs transition-colors group"
      >
        <Search className="w-3.5 h-3.5 shrink-0" />
        <span className="flex-1 text-left">Search anything...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-border bg-muted text-[10px] font-medium text-muted-foreground">
          <Command className="w-2.5 h-2.5" />K
        </kbd>
      </button>

      {/* Modal */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh]"
            >
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.96 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="relative w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
              >
                {/* Search input */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                  <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search equipment, patients, rentals..."
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
                  />
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-border bg-muted text-[10px] font-medium text-muted-foreground">
                    ESC
                  </kbd>
                </div>

                {/* Results */}
                <div
                  ref={listRef}
                  className="max-h-80 overflow-y-auto"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {query.trim() === '' ? (
                    <>
                      <div className="px-4 py-2">
                        <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                          <Sparkles className="w-3 h-3" />
                          Quick Actions
                        </p>
                      </div>
                      <div className="px-2 pb-2">
                        {quickActions.map((action, i) => {
                          const globalIdx = allResults.length + i;
                          const isSelected = selectedIndex === globalIdx;
                          return (
                            <button
                              key={action.id}
                              data-search-item
                              className={cn(
                                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors',
                                isSelected ? 'bg-accent/60' : 'hover:bg-accent/30'
                              )}
                              onMouseEnter={() => setSelectedIndex(globalIdx)}
                              onClick={() => {
                                navigate(action.href);
                                setOpen(false);
                              }}
                            >
                              <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                                <action.icon className="w-3.5 h-3.5 text-primary" />
                              </div>
                              <span className="text-sm text-foreground flex-1">{action.label}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/40" />
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : allResults.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                        <Search className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium text-foreground">No results found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Try a different search term
                      </p>
                    </div>
                  ) : (
                    <>
                      {categories.map((cat) => (
                        <div key={cat.name}>
                          <div className="px-4 py-2">
                            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                              <cat.icon className="w-3 h-3" />
                              {cat.name}
                            </p>
                          </div>
                          <div className="px-2 pb-1">
                            {cat.results.map((result) => {
                              const globalIdx = allResults.indexOf(result);
                              const isSelected = selectedIndex === globalIdx;
                              return (
                                <button
                                  key={result.id}
                                  data-search-item
                                  className={cn(
                                    'w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors',
                                    isSelected ? 'bg-accent/60' : 'hover:bg-accent/30'
                                  )}
                                  onMouseEnter={() => setSelectedIndex(globalIdx)}
                                  onClick={() => {
                                    navigate(result.href);
                                    setOpen(false);
                                  }}
                                >
                                  <div className="w-7 h-7 rounded-md bg-muted flex items-center justify-center shrink-0 mt-0.5">
                                    <result.icon className="w-3.5 h-3.5 text-muted-foreground" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm text-foreground truncate">
                                      {highlightMatch(result.title, query)}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                                      {highlightMatch(result.description, query)}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  {allResults.length > 0 && (
                    <div className="border-t border-border px-4 py-2">
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                        <Sparkles className="w-3 h-3" />
                        Quick Actions
                      </p>
                      <div className="mt-1">
                        {quickActions.map((action, i) => {
                          const globalIdx = allResults.length + i;
                          const isSelected = selectedIndex === globalIdx;
                          return (
                            <button
                              key={action.id}
                              data-search-item
                              className={cn(
                                'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors',
                                isSelected ? 'bg-accent/60' : 'hover:bg-accent/30'
                              )}
                              onMouseEnter={() => setSelectedIndex(globalIdx)}
                              onClick={() => {
                                navigate(action.href);
                                setOpen(false);
                              }}
                            >
                              <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                                <action.icon className="w-3.5 h-3.5 text-primary" />
                              </div>
                              <span className="text-sm text-foreground flex-1">{action.label}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/40" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-muted/30">
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1 py-0.5 rounded border border-border bg-card text-[9px] font-medium">
                        ↑↓
                      </kbd>
                      Navigate
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1 py-0.5 rounded border border-border bg-card text-[9px] font-medium">
                        ↵
                      </kbd>
                      Open
                    </span>
                  </div>
                  <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-border bg-card text-[9px] font-medium text-muted-foreground">
                    <Command className="w-2 h-2" />K
                  </kbd>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
