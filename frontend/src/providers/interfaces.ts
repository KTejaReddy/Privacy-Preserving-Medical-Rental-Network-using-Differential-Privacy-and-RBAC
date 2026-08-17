export interface AuthProvider {
  login(): Promise<void>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<any>;
}

export interface DatabaseProvider {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}

export interface StorageProvider {
  uploadFile(file: File): Promise<string>;
  deleteFile(fileId: string): Promise<void>;
}

export interface NotificationProvider {
  send(message: string, userId: string): Promise<void>;
}

export interface MapsProvider {
  getCoordinates(address: string): Promise<{ lat: number; lng: number }>;
}

export interface AIProvider {
  analyzeData(data: any): Promise<any>;
}

export interface PaymentsProvider {
  processPayment(amount: number, method: string): Promise<boolean>;
}

export interface EmailProvider {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
}

export interface SMSProvider {
  sendSMS(to: string, message: string): Promise<void>;
}

export interface AuditProvider {
  logAction(action: string, metadata: any): Promise<void>;
}

export interface AnalyticsProvider {
  trackEvent(event: string, properties: any): Promise<void>;
}

export interface PrivacyProvider {
  anonymize(data: any, epsilon: number): Promise<any>;
}
