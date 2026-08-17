import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User, RoleId } from '../types';

const MOCK_USERS: User[] = [
  { id: '1', username: 'alice', email: 'alice@example.com', fullName: 'Alice Johnson', role: 'patient', avatarUrl: '', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '2', username: 'bob', email: 'bob@vendor.com', fullName: 'Bob Smith', role: 'vendor', avatarUrl: '', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '3', username: 'sarah', email: 'sarah@hospital.com', fullName: 'Dr. Sarah Williams', role: 'hospital', avatarUrl: '', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '4', username: 'james', email: 'james@medishare.com', fullName: 'James Brown', role: 'staff', avatarUrl: '', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '5', username: 'eva', email: 'eva@audit.com', fullName: 'Eva Martinez', role: 'auditor', avatarUrl: '', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '6', username: 'david', email: 'david@medishare.com', fullName: 'David Chen', role: 'admin', avatarUrl: '', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '7', username: 'priya', email: 'priya@medishare.com', fullName: 'Priya Sharma', role: 'super_admin', avatarUrl: '', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
];

interface CurrentUserContextType {
  user: User | null;
  setUser: (user: User) => void;
  users: User[];
  switchRole: (roleId: RoleId) => void;
}

const CurrentUserContext = createContext<CurrentUserContextType | null>(null);

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('medishare-current-user');
    return stored ? JSON.parse(stored) : MOCK_USERS[6];
  });

  const switchRole = (roleId: RoleId) => {
    const newUser = MOCK_USERS.find(u => u.role === roleId);
    if (newUser) {
      setUser(newUser);
      localStorage.setItem('medishare-current-user', JSON.stringify(newUser));
    }
  };

  useEffect(() => {
    if (user) localStorage.setItem('medishare-current-user', JSON.stringify(user));
  }, [user]);

  return (
    <CurrentUserContext.Provider value={{ user, setUser, users: MOCK_USERS, switchRole }}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  const ctx = useContext(CurrentUserContext);
  if (!ctx) throw new Error('useCurrentUser must be used within CurrentUserProvider');
  return ctx;
}
