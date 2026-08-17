// Core Platform Service Abstractions

export interface IAuditService {
  logEvent(action: string, module: string, details?: any): Promise<void>;
  getAuditLogs(filters?: any): Promise<any[]>;
}

export interface IAnalyticsService {
  trackPageview(path: string): void;
  trackInteraction(element: string, action: string): void;
}

export interface IPrivacyService {
  getEpsilonBudget(): Promise<number>;
  applyNoise(data: number, epsilon: number): number;
}

export interface INotificationService {
  sendEmail(to: string, template: string, context: any): Promise<boolean>;
  sendSMS(to: string, message: string): Promise<boolean>;
}

export interface IEncryptionService {
  encrypt(data: string): Promise<string>;
  decrypt(hash: string): Promise<string>;
}
