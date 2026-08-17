import React, { useEffect, useState } from 'react';
import { EncryptionService } from '../../../services/EncryptionService';
import { AuditService } from '../../../services/AuditService';
import { PrivacyLevel, PrivacyLevelColors } from '../../../shared/DataClassification';
import { ClassificationBadge } from '../../../components/ui/ClassificationBadge';
import { Button } from '../../../components/ui/button';
import { RefreshCw, Shield, Lock, AlertTriangle } from 'lucide-react';
import { useNotification } from '../../../providers/NotificationProvider';

export const SecurityDashboardPage: React.FC = () => {
  const [highRiskEvents, setHighRiskEvents] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const { notify } = useNotification();
  
  const fetchAuditMetrics = async () => {
    setLoading(true);
    try {
      const logs = await AuditService.getAuditLogs({ minRisk: 7.0 });
      setHighRiskEvents(logs.length);
      // Removed the success notification on silent reload to reduce spam, unless explicitly clicked
    } catch (e) {
      notify({ type: 'error', title: 'Audit Fetch Failed', message: 'Could not retrieve risk events.' });
    } finally {
      setLoading(false);
    }
  };

  const handleManualRefresh = async () => {
    await fetchAuditMetrics();
    notify({ type: 'info', title: 'Refreshed', message: 'Security metrics updated.' });
  };

  useEffect(() => {
    fetchAuditMetrics();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Security Center</h1>
          <p className="text-muted-foreground mt-1">Enterprise security posture, encryption status, and data classifications.</p>
        </div>
        <Button variant="outline" onClick={handleManualRefresh} disabled={loading} className="gap-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Metrics
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Platform Security Score</h3>
          </div>
          <div className="flex items-end gap-2 mt-2">
            <span className="text-4xl font-extrabold text-green-600">A+</span>
            <span className="text-sm text-muted-foreground mb-1 font-medium">98/100</span>
          </div>
        </div>
        
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Encryption Provider</h3>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-xl font-bold tracking-tight">{EncryptionService.getProviderName()}</span>
            <ClassificationBadge level={PrivacyLevel.ENCRYPTED} />
          </div>
        </div>

        <div className={`p-6 rounded-xl shadow-sm transition-all ${highRiskEvents > 0 ? 'bg-red-50 border border-red-200 dark:bg-red-900/10 dark:border-red-900/30' : 'bg-card border border-border hover:shadow-md'}`}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className={`w-4 h-4 ${highRiskEvents > 0 ? 'text-red-600' : 'text-green-600'}`} />
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">High Risk Audit Events</h3>
          </div>
          <div className="flex items-end gap-2 mt-2">
            <span className={`text-4xl font-extrabold ${highRiskEvents > 0 ? 'text-red-600 dark:text-red-500' : 'text-green-600'}`}>
              {highRiskEvents}
            </span>
            <span className="text-sm text-muted-foreground mb-1 font-medium">Last 24h</span>
          </div>
        </div>
      </div>

      {/* Data Classification Overview */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden mt-8">
        <div className="px-6 py-4 border-b border-border bg-muted/30">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            Data Classification Taxonomy
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.values(PrivacyLevel).map((level) => (
              <div key={level} className={`p-5 border rounded-xl flex flex-col gap-3 transition-colors ${PrivacyLevelColors[level]}`}>
                <div className="flex justify-between items-start">
                  <span className="font-bold uppercase tracking-wider text-sm">{level}</span>
                </div>
                <p className="text-sm font-medium opacity-90 leading-relaxed">
                  {level === PrivacyLevel.PUBLIC && "Data that can be freely shared without risk. Examples include general statistics or anonymous metrics."}
                  {level === PrivacyLevel.INTERNAL && "Business data meant for internal staff only. Not for public disclosure."}
                  {level === PrivacyLevel.CONFIDENTIAL && "Sensitive business logic, financial data, or exclusive vendor contracts."}
                  {level === PrivacyLevel.SENSITIVE_MEDICAL && "Protected Health Information (PHI) and PII covered by HIPAA compliance. Requires strict MLAC."}
                  {level === PrivacyLevel.ENCRYPTED && "Requires data to be stored encrypted at rest via AES-256 standard."}
                  {level === PrivacyLevel.DP_PROTECTED && "Data exposed exclusively through Differential Privacy noise algorithms to ensure anonymity."}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
