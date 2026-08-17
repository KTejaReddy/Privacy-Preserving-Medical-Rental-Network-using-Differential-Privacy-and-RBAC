import { EventBus, PLATFORM_EVENTS } from '../shared/EventBus';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  module: string;
  details: any;
  riskScore: number;
  correlationId: string;
}

class AuditServiceManager {
  private logs: AuditLogEntry[] = [];

  constructor() {
    // Listen to MLAC Denies
    EventBus.subscribe('SECURITY_PERMISSION_DENIED', (payload) => {
      this.logEvent('PERMISSION_DENIED', 'Security', payload, 8.5);
    });
  }

  async logEvent(action: string, module: string, details?: any, riskScore: number = 1.0, correlationId?: string): Promise<void> {
    const entry: AuditLogEntry = {
      id: `AUD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      action,
      module,
      details,
      riskScore,
      correlationId: correlationId || `CID-${Math.random().toString(36).substring(2, 9)}`
    };
    
    this.logs.unshift(entry);
    
    // In production, this flushes to the backend
    console.log(`[AuditService] Logged: ${action}`, entry);
  }

  async getAuditLogs(filters?: { minRisk?: number; module?: string }): Promise<AuditLogEntry[]> {
    let result = [...this.logs];
    if (filters?.minRisk !== undefined) {
      result = result.filter(log => log.riskScore >= filters.minRisk!);
    }
    if (filters?.module) {
      result = result.filter(log => log.module === filters.module);
    }
    return result;
  }
}

export const AuditService = new AuditServiceManager();
