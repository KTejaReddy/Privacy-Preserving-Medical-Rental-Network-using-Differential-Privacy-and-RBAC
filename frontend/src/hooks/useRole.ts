import { useCurrentUser } from './useCurrentUser';
import { PERMISSIONS, RoleId } from '../config/roles';

export function useRole() {
  const { user, setUser } = useCurrentUser();
  const role = user?.role as RoleId;

  const hasPermission = (permission: string): boolean => {
    const perms = PERMISSIONS[role] || [];
    return perms.includes('*') || perms.includes(permission);
  };

  const canAccess = (module: string): boolean => {
    return hasPermission(`manage_${module}`) || hasPermission(`view_${module}`);
  };

  const isAdmin = role === 'admin' || role === 'super_admin';
  const isSuperAdmin = role === 'super_admin';
  const isAuditor = role === 'auditor';

  return { role, user, setUser, hasPermission, canAccess, isAdmin, isSuperAdmin, isAuditor };
}
