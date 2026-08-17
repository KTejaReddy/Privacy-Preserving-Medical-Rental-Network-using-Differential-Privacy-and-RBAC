import { createContext, useContext, useState, ReactNode } from 'react';

interface EpsilonContextType {
  epsilon: number;
  setEpsilon: (value: number) => void;
}

const EpsilonContext = createContext<EpsilonContextType | null>(null);

export function EpsilonProvider({ children }: { children: ReactNode }) {
  const [epsilon, setEpsilonState] = useState<number>(() => {
    const stored = localStorage.getItem('medishare-epsilon');
    return stored ? parseFloat(stored) : 1.0;
  });

  const setEpsilon = (value: number) => {
    setEpsilonState(value);
    localStorage.setItem('medishare-epsilon', value.toString());
  };

  return (
    <EpsilonContext.Provider value={{ epsilon, setEpsilon }}>
      {children}
    </EpsilonContext.Provider>
  );
}

export function useEpsilon() {
  const ctx = useContext(EpsilonContext);
  if (!ctx) throw new Error('useEpsilon must be used within EpsilonProvider');
  return ctx;
}
