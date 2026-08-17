export const ROLES = [
  { id: 'patient', label: 'Patient', description: 'Can view own rentals and equipment', color: 'blue' },
  { id: 'vendor', label: 'Vendor', description: 'Can manage equipment and maintenance', color: 'green' },
  { id: 'hospital', label: 'Hospital', description: 'Can manage rentals and patients', color: 'purple' },
  { id: 'staff', label: 'Staff', description: 'Can manage day-to-day operations', color: 'orange' },
  { id: 'auditor', label: 'Auditor', description: 'Can view audit logs and analytics', color: 'cyan' },
  { id: 'admin', label: 'Admin', description: 'Full system access', color: 'red' },
  { id: 'super_admin', label: 'Super Admin', description: 'Complete system control', color: 'amber' },
] as const;

export type RoleId = (typeof ROLES)[number]['id'];

export const PERMISSIONS: Record<string, string[]> = {
  patient: ['view_equipment', 'view_own_rentals', 'create_rental_request'],
  vendor: ['view_equipment', 'manage_equipment', 'view_maintenance', 'manage_maintenance', 'view_rentals'],
  hospital: ['view_equipment', 'manage_rentals', 'view_patients', 'view_reports', 'manage_hospital_staff'],
  staff: ['view_equipment', 'manage_rentals', 'view_maintenance', 'manage_inventory', 'view_patients'],
  auditor: ['view_audit_logs', 'view_analytics', 'view_security', 'view_all_rentals', 'view_all_equipment'],
  admin: ['view_equipment', 'manage_equipment', 'manage_rentals', 'view_audit_logs', 'view_analytics', 'manage_users', 'manage_settings', 'view_security', 'manage_maintenance'],
  super_admin: ['*'],
};

export const MODULES = [
  'Dashboard', 'Inventory', 'Equipment', 'Rentals', 'Maintenance',
  'Audit Logs', 'Analytics', 'Security', 'Privacy Lab', 'Roles',
  'Notifications', 'Settings', 'Developer',
] as const;

export const MODULE_PERMISSIONS: Record<string, Record<string, { view: boolean; create: boolean; edit: boolean; delete: boolean }>> = {
  super_admin: Object.fromEntries(
    MODULES.map(m => [m.toLowerCase().replace(/\s+/g, '_'), { view: true, create: true, edit: true, delete: true }])
  ),
  admin: Object.fromEntries(
    MODULES.map(m => [m.toLowerCase().replace(/\s+/g, '_'), { view: true, create: true, edit: true, delete: true }])
  ),
  auditor: Object.fromEntries(
    MODULES.map(m => [m.toLowerCase().replace(/\s+/g, '_'), { view: true, create: false, edit: false, delete: false }])
  ),
};
