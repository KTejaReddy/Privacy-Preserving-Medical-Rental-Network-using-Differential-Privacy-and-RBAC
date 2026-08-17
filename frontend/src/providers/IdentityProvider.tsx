import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ROLES } from '../shared/constants';
import { EventBus, PLATFORM_EVENTS } from '../shared/EventBus';
import { AuditService } from '../services/AuditService';

type RoleType = typeof ROLES[keyof typeof ROLES];

interface IdentityContextType {
  role: RoleType;
  setRole: (role: RoleType) => void;
  isAuthenticated: boolean;
  login: (username: string, role: RoleType) => void;
  logout: () => void;
}

const defaultRole = ROLES.PATIENT;

const IdentityContext = createContext<IdentityContextType | undefined>(undefined);

export const IdentityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('medishare-demo-auth') === 'true';
  });

  const [role, setRoleState] = useState<RoleType>(() => {
    const savedRole = localStorage.getItem('medishare-demo-role') as RoleType;
    return Object.values(ROLES).includes(savedRole) ? savedRole : defaultRole;
  });

  const setRole = (newRole: RoleType) => {
    setRoleState(newRole);
    localStorage.setItem('medishare-demo-role', newRole);
    EventBus.publish(PLATFORM_EVENTS.ROLE_CHANGED, { role: newRole });
  };

  const login = (username: string, assignedRole: RoleType) => {
    setIsAuthenticated(true);
    localStorage.setItem('medishare-demo-auth', 'true');
    setRole(assignedRole);
    AuditService.logEvent('USER_LOGIN', 'Security', { username, role: assignedRole }, 1.0);
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('medishare-demo-auth', 'false');
    AuditService.logEvent('USER_LOGOUT', 'Security', { role }, 1.0);
    EventBus.publish(PLATFORM_EVENTS.ROLE_CHANGED, { role: 'LoggedOut' });
  };

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'medishare-demo-auth') {
        setIsAuthenticated(e.newValue === 'true');
      }
      if (e.key === 'medishare-demo-role' && e.newValue) {
        const newRole = e.newValue as RoleType;
        if (Object.values(ROLES).includes(newRole)) {
          setRoleState(newRole);
          EventBus.publish(PLATFORM_EVENTS.ROLE_CHANGED, { role: newRole, source: 'storage' });
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <IdentityContext.Provider value={{ role, setRole, isAuthenticated, login, logout }}>
      {children}
    </IdentityContext.Provider>
  );
};

export const useIdentity = () => {
  const context = useContext(IdentityContext);
  if (!context) {
    throw new Error('useIdentity must be used within an IdentityProvider');
  }
  return context;
};
