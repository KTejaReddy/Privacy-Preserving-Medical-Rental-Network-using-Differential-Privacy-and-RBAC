export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: RoleId;
  avatarUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type RoleId = 'patient' | 'vendor' | 'hospital' | 'staff' | 'auditor' | 'admin' | 'super_admin';

export interface Equipment {
  id: string;
  name: string;
  category: string;
  description: string;
  manufacturer: string;
  modelNumber: string;
  serialNumber: string;
  imageUrl: string;
  qrCode: string;
  specifications: Record<string, string>;
  status: 'available' | 'rented' | 'maintenance' | 'retired';
  dailyRate: number;
  depositAmount: number;
  location: string;
  vendorId: string;
  vendorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Rental {
  id: string;
  equipmentId: string;
  equipmentName: string;
  patientId: string;
  patientName: string;
  hospitalId: string;
  hospitalName: string;
  startDate: string;
  endDate: string;
  actualReturnDate: string | null;
  status: 'pending' | 'active' | 'completed' | 'cancelled' | 'overdue';
  totalCost: number;
  depositPaid: number;
  paymentStatus: 'pending' | 'partial' | 'paid' | 'refunded';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Maintenance {
  id: string;
  equipmentId: string;
  equipmentName: string;
  vendorId: string;
  vendorName: string;
  scheduledDate: string;
  completedDate: string | null;
  maintenanceType: string;
  description: string;
  cost: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  notes: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  role: string;
  module: string;
  action: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  status: 'success' | 'failure' | 'warning';
  ipAddress: string;
  userAgent: string;
  deviceType: string;
  browser: string;
  severity: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'system' | 'security' | 'maintenance' | 'inventory' | 'privacy' | 'rental';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  rentalId: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string;
  createdAt: string;
}

export interface AnalyticsData {
  totalEquipment: number;
  totalEquipmentProtected: number;
  totalRentals: number;
  totalRentalsProtected: number;
  activeRentals: number;
  activeRentalsProtected: number;
  totalRevenue: number;
  totalRevenueProtected: number;
  privacyBudget: number;
  epsilon: number;
  noiseMagnitude: number;
}

export interface PrivacySimulation {
  originalValue: number;
  noiseAdded: number;
  protectedValue: number;
  epsilon: number;
  privacyBudget: number;
  delta: number;
  sensitivity: number;
  distribution: { x: number; y: number }[];
}

export interface SecurityStatus {
  encryption: { status: 'enabled' | 'disabled'; description: string };
  rbac: { status: 'enabled' | 'disabled'; description: string };
  mlac: { status: 'enabled' | 'disabled'; description: string };
  jwtStatus: { status: 'enabled' | 'disabled'; description: string };
  rateLimiting: { status: 'enabled' | 'disabled'; description: string };
  cors: { status: 'enabled' | 'disabled'; description: string };
  csrf: { status: 'enabled' | 'disabled'; description: string };
  sqlInjection: { status: 'enabled' | 'disabled'; description: string };
  xssProtection: { status: 'enabled' | 'disabled'; description: string };
  securityHeaders: { status: 'enabled' | 'disabled'; description: string };
  https: { status: 'enabled' | 'disabled'; description: string };
  auditLogs: { status: 'enabled' | 'disabled'; description: string };
  passwordPolicy: { status: 'enabled' | 'disabled'; description: string };
  privacyBudget: { status: 'enabled' | 'disabled'; description: string };
  securityScore: number;
  compliance: { hipaa: boolean; gdpr: boolean; soc2: boolean; iso27001: boolean };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface IntegrationConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  configured: boolean;
  status: 'connected' | 'disconnected' | 'error';
  icon: string;
  configFields: { key: string; label: string; type: string; required: boolean }[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}
