import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ModuleRegistry } from '../../shared/ModuleRegistry';
import type { NavigationItem } from '../../shared/ModuleRegistry';
import { usePermission } from '../../providers/PermissionProvider';

interface CommandPaletteProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen: externalOpen, onClose: externalClose }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setIsOpen = (val: boolean) => {
    setInternalOpen(val);
    if (!val && externalClose) externalClose();
  };
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<{ title: string; url: string; description?: string }[]>([]);
  const navigate = useNavigate();
  const { hasPermission } = usePermission();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (!search || !isOpen) {
        setSearchResults([]);
        return;
      }
      
      const providers = ModuleRegistry.getSearchProviders();
      const allResults = await Promise.all(providers.map(p => p.search(search)));
      setSearchResults(allResults.flat());
    };
    
    fetchResults();
  }, [search, isOpen]);

  if (!isOpen) return null;

  // Filter navigation items based on search and permissions
  const navItems = ModuleRegistry.getNavigation().filter((item: NavigationItem) => {
    if (item.requiredPermission && !hasPermission(item.requiredPermission.module, item.requiredPermission.action)) {
      return false;
    }
    return item.label.toLowerCase().includes(search.toLowerCase());
  });

  const handleSelect = (path: string) => {
    navigate(path);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-start justify-center pt-32">
      <div className="w-full max-w-2xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center px-4 py-3 border-b border-border">
          <input
            autoFocus
            className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-lg"
            placeholder="Type a command or search entities (e.g., 'wheelchair')..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button onClick={() => setIsOpen(false)} className="text-muted-foreground text-sm border border-border rounded px-2">Esc</button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {navItems.length === 0 && searchResults.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">No results found.</p>
          ) : (
            <div className="space-y-4">
              {navItems.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase">Navigation</div>
                  {navItems.map(item => (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item.path)}
                      className="px-4 py-3 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-md flex items-center justify-between"
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-muted-foreground capitalize">{item.section}</span>
                    </div>
                  ))}
                </div>
              )}
              
              {searchResults.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase border-t border-border pt-4">Module Content</div>
                  {searchResults.map((res, i) => (
                    <div
                      key={i}
                      onClick={() => handleSelect(res.url)}
                      className="px-4 py-3 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-md flex items-center justify-between"
                    >
                      <span>{res.title}</span>
                      {res.description && <span className="text-xs text-muted-foreground">{res.description}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
