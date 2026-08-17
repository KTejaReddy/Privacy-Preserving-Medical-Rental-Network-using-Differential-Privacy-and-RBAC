export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  EQUIPMENT: '/equipment',
  RENTALS: '/rentals',
  PATIENTS: '/patients',
  HOSPITALS: '/hospitals',
  VENDORS: '/vendors',
  MAINTENANCE: '/maintenance',
  AUDIT_LOGS: '/audit-logs',
  PRIVACY_LAB: '/privacy-lab',
  SECURITY_CENTER: '/security-center',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  UNAUTHORIZED: '/unauthorized'
} as const;

export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  AUDITOR: 'Auditor',
  HOSPITAL: 'Hospital',
  VENDOR: 'Vendor',
  PATIENT: 'Patient',
  MAINTENANCE_STAFF: 'Maintenance Staff',
  DELIVERY_STAFF: 'Delivery Staff'
} as const;

export const EQUIPMENT_CATEGORIES = [
  'Wheelchair',
  'Hospital Bed',
  'Oxygen Concentrator',
  'Nebulizer',
  'CPAP',
  'ECG Monitor',
  'Infusion Pump',
  'Patient Monitor',
  'Defibrillator',
  'Ventilator'
] as const;

export const STATUS_VALUES = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  FAILED: 'Failed'
} as const;
