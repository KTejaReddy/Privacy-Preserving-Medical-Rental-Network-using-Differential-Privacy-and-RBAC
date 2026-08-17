// We will use Zustand for lightweight global state in Phase 2
// For now, this is the architectural foundation

export interface AppState {
  theme: 'light' | 'dark' | 'system';
  currentRole: string;
  notifications: any[];
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setRole: (role: string) => void;
}

// export const useAppStore = create<AppState>((set) => ({ ... }))
