import { appConfig } from '../config/app';

export const APP_NAME = appConfig.name;
export const APP_SUBTITLE = appConfig.subtitle;
export const APP_VERSION = appConfig.version;

export const STORAGE_KEYS = {
  THEME: 'medishare-theme',
  CURRENT_USER: 'medishare-current-user',
  EPSILON: 'medishare-epsilon',
  SIDEBAR_STATE: 'medishare-sidebar',
} as const;

export const THEME_OPTIONS = ['light', 'dark', 'system'] as const;

export const EQUIPMENT_CATEGORIES = [
  'Ventilators', 'Monitoring', 'Imaging', 'Surgical', 'Diagnostic',
  'Therapy', 'Laboratory', 'Patient Care', 'Emergency', 'Sterilization',
] as const;

export const MAINTENANCE_TYPES = [
  'Preventive', 'Corrective', 'Calibration', 'Inspection', 'Emergency Repair',
] as const;

export const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;

export const NOTIFICATION_TYPES = [
  { id: 'system', label: 'System', icon: 'Settings' },
  { id: 'security', label: 'Security', icon: 'Shield' },
  { id: 'maintenance', label: 'Maintenance', icon: 'Wrench' },
  { id: 'inventory', label: 'Inventory', icon: 'Package' },
  { id: 'privacy', label: 'Privacy', icon: 'Lock' },
  { id: 'rental', label: 'Rental', icon: 'Calendar' },
] as const;

export const PAYMENT_METHODS = ['Credit Card', 'Bank Transfer', 'Insurance', 'Cash', 'Check'] as const;

export const RENTAL_STATUSES = ['pending', 'active', 'completed', 'cancelled', 'overdue'] as const;

export const EQUIPMENT_STATUSES = ['available', 'rented', 'maintenance', 'retired'] as const;
