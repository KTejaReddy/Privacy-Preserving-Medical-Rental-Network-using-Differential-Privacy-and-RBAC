import React, { createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { useIdentity } from './IdentityProvider';
import { ROLES } from '../shared/constants';
import { ModuleRegistry } from '../shared/ModuleRegistry';
import { EventBus, PLATFORM_EVENTS } from '../shared/EventBus';

export type PermissionAction = 'read' | 'write' | 'delete' | 'execute' | 'approve' | string;
export type PermissionModule = string;

export interface MLACContext {
  resourceId?: string;
  departmentId?: string;
  hospitalId?: string;
  ownerId?: string;
  [key: string]: any;
}

export interface ExplainableDecision {
  allowed: boolean;
  reason: string;
  matchedRole?: string;
  matchedAction?: string;
  matchedScope?: string;
}

// Advanced ABAC/MLAC Matrix Support
type RolePermissions = {
  [module: string]: PermissionAction[];
};

// Hierarchy definition
export const ROLE_HIERARCHY: Record<string, string[]> = {
  [ROLES.SUPER_ADMIN]: [ROLES.ADMIN, ROLES.AUDITOR, ROLES.HOSPITAL, ROLES.VENDOR],
  [ROLES.ADMIN]: [ROLES.HOSPITAL, ROLES.VENDOR],
  [ROLES.HOSPITAL]: [ROLES.STAFF, ROLES.DELIVERY],
};

const corePermissionConfig: Record<string, RolePermissions> = {
  [ROLES.ADMIN]: {
    settings: ['read', 'write'],
    security: ['read', 'write'],
  },
  [ROLES.SUPER_ADMIN]: {
    // Inherits everything below
  }
};

interface PermissionContextType {
  hasPermission: (module: PermissionModule, action: PermissionAction, context?: MLACContext) => boolean;
  evaluatePermission: (module: PermissionModule, action: PermissionAction, context?: MLACContext) => ExplainableDecision;
  getRawMatrix: () => Record<string, RolePermissions>;
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined);

export const PermissionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { role } = useIdentity();
  const [permissionConfig, setPermissionConfig] = useState<Record<string, RolePermissions>>(corePermissionConfig);

  useEffect(() => {
    const buildMatrix = () => {
      const newMatrix = { ...corePermissionConfig };
      const registeredPermissions = ModuleRegistry.getPermissions();
      
      for (const [regRole, modules] of Object.entries(registeredPermissions)) {
        if (!newMatrix[regRole]) newMatrix[regRole] = {};
        for (const [moduleName, actions] of Object.entries(modules)) {
          if (!newMatrix[regRole][moduleName]) newMatrix[regRole][moduleName] = [];
          newMatrix[regRole][moduleName] = Array.from(new Set([...newMatrix[regRole][moduleName], ...actions]));
        }
      }
      setPermissionConfig(newMatrix);
    };

    buildMatrix();
    return EventBus.subscribe(PLATFORM_EVENTS.MODULE_REGISTERED, buildMatrix);
  }, []);

  // Recursive role inheritance check
  const checkRoleInheritance = (currentRole: string, targetRole: string, visited: Set<string> = new Set()): boolean => {
    if (currentRole === targetRole) return true;
    if (visited.has(currentRole)) return false;
    visited.add(currentRole);
    
    const children = ROLE_HIERARCHY[currentRole] || [];
    for (const childRole of children) {
      if (checkRoleInheritance(childRole, targetRole, visited)) return true;
    }
    return false;
  };

  const evaluatePermission = useMemo(() => {
    return (module: PermissionModule, action: PermissionAction, context?: MLACContext): ExplainableDecision => {
      // 1. Super Admin Bypass
      if (role === ROLES.SUPER_ADMIN) {
        return { allowed: true, reason: 'Super Admin inherently bypasses all restrictions.', matchedRole: role };
      }

      // 2. Direct Role Match
      const directPerms = permissionConfig[role]?.[module] || [];
      if (directPerms.includes(action)) {
        return { allowed: true, reason: 'Direct permission granted.', matchedRole: role, matchedAction: action };
      }

      // 3. Inheritance Match
      for (const [configRole, modules] of Object.entries(permissionConfig)) {
        if (checkRoleInheritance(role, configRole)) {
          const inheritedPerms = modules[module] || [];
          if (inheritedPerms.includes(action)) {
            return { 
              allowed: true, 
              reason: `Permission inherited from ${configRole}.`, 
              matchedRole: configRole, 
              matchedAction: action 
            };
          }
        }
      }

      // 4. Default Deny
      EventBus.publish('SECURITY_PERMISSION_DENIED', { role, module, action, context });
      return { allowed: false, reason: 'No matching policy found.', matchedRole: role };
    };
  }, [role, permissionConfig]);

  const hasPermission = (module: PermissionModule, action: PermissionAction, context?: MLACContext) => {
    return evaluatePermission(module, action, context).allowed;
  };

  return (
    <PermissionContext.Provider value={{ hasPermission, evaluatePermission, getRawMatrix: () => permissionConfig }}>
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermission = () => {
  const context = useContext(PermissionContext);
  if (!context) throw new Error('usePermission must be used within a PermissionProvider');
  return context;
};

export const ProtectedUI: React.FC<{ module: PermissionModule; action: PermissionAction; context?: MLACContext; children: ReactNode; fallback?: ReactNode }> = ({ module, action, context, children, fallback = null }) => {
  const { hasPermission } = usePermission();
  if (!hasPermission(module, action, context)) return <>{fallback}</>;
  return <>{children}</>;
};
