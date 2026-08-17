import React, { useState, useEffect } from 'react';
import { IntegrationRegistry } from '../../../shared/IntegrationRegistry';
import type { IIntegration, IntegrationStatus } from '../../../shared/IntegrationRegistry';
import { Plug, Wifi, WifiOff, AlertTriangle, RefreshCw, Layers } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { useNotification } from '../../../providers/NotificationProvider';
import { AuditService } from '../../../services/AuditService';

export const IntegrationDashboardPage: React.FC = () => {
  const [integrations, setIntegrations] = useState<IIntegration[]>([]);
  const [healthStatus, setHealthStatus] = useState<Record<string, { status: IntegrationStatus; message?: string }>>({});
  const [selectedIntegration, setSelectedIntegration] = useState<IIntegration | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const { notify } = useNotification();

  useEffect(() => {
    const registryIntegrations = IntegrationRegistry.getIntegrations();
    setIntegrations(registryIntegrations);
    if (registryIntegrations.length > 0) {
      setSelectedIntegration(registryIntegrations[0]);
    }
    
    // Check health for all integrations
    registryIntegrations.forEach(async (integration) => {
      try {
        const health = await integration.checkHealth();
        setHealthStatus(prev => ({ ...prev, [integration.id]: health }));
      } catch (e) {
        setHealthStatus(prev => ({ ...prev, [integration.id]: { status: 'error', message: 'Health check failed' } }));
      }
    });
  }, []);

  const handleTestConnection = () => {
    if (!selectedIntegration) return;
    setIsTesting(true);
    setTimeout(() => {
      setIsTesting(false);
      const isConnected = healthStatus[selectedIntegration.id]?.status === 'connected';
      if (isConnected) {
        notify({ type: 'success', title: 'Connection Test Passed', message: `Successfully connected to ${selectedIntegration.name}.` });
        AuditService.logEvent('INTEGRATION_TEST_SUCCESS', 'Operations', { integration: selectedIntegration.id }, 2.0);
      } else {
        notify({ type: 'error', title: 'Connection Test Failed', message: `Could not establish connection to ${selectedIntegration.name}.` });
        AuditService.logEvent('INTEGRATION_TEST_FAILED', 'Operations', { integration: selectedIntegration.id }, 5.0);
      }
    }, 800);
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Plug className="w-7 h-7 text-primary" />
            Integration Hub
          </h1>
          <p className="text-muted-foreground mt-1">Manage third-party connections, webhooks, and mock service fallbacks.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* List of Integrations */}
        <div className="md:col-span-1 space-y-4">
          {integrations.length === 0 ? (
            <div className="bg-muted/30 border border-dashed rounded-xl p-8 text-center text-muted-foreground text-sm flex flex-col items-center">
              <Layers className="w-8 h-8 mb-2 opacity-50" />
              No integrations registered in the system.
            </div>
          ) : (
            integrations.map(integration => {
              const health = healthStatus[integration.id];
              const isSelected = selectedIntegration?.id === integration.id;
              
              return (
                <div 
                  key={integration.id} 
                  onClick={() => setSelectedIntegration(integration)}
                  className={`p-5 rounded-xl border cursor-pointer transition-all ${isSelected ? 'bg-primary/5 border-primary shadow-sm' : 'bg-card border-border hover:border-primary/50 hover:shadow-sm'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className={`font-semibold ${isSelected ? 'text-primary' : 'text-foreground'}`}>{integration.name}</h3>
                    {health && (
                      <div className="flex items-center gap-1.5 bg-background border px-2 py-0.5 rounded shadow-sm">
                        <span className={`w-2 h-2 rounded-full ${
                          health.status === 'connected' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' :
                          health.status === 'error' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' :
                          'bg-gray-400'
                        }`}></span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          {health.status === 'connected' ? 'Online' : health.status === 'error' ? 'Error' : 'Pending'}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{integration.description}</div>
                </div>
              );
            })
          )}
        </div>

        {/* Integration Details / Settings */}
        <div className="md:col-span-2">
          {selectedIntegration ? (
            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col h-full animate-in slide-in-from-right-2">
              <div className="px-6 py-5 border-b border-border bg-muted/20 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${healthStatus[selectedIntegration.id]?.status === 'connected' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400'}`}>
                    {healthStatus[selectedIntegration.id]?.status === 'connected' ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
                  </div>
                  <h3 className="font-semibold text-lg text-foreground">{selectedIntegration.name} Configuration</h3>
                </div>
                <span className="text-xs font-mono font-semibold bg-muted/50 border px-2.5 py-1 rounded-full text-muted-foreground">v{selectedIntegration.version}</span>
              </div>
              
              <div className="p-6 flex-1 bg-background">
                <selectedIntegration.settingsComponent />
              </div>
              
              <div className="px-6 py-4 bg-muted/30 border-t border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-2 text-sm bg-background border px-3 py-1.5 rounded-lg shadow-sm">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">Status</span>
                  <span className={`font-semibold flex items-center gap-1.5 ${healthStatus[selectedIntegration.id]?.status === 'connected' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {healthStatus[selectedIntegration.id]?.status === 'connected' ? <CheckCircleIcon /> : <AlertTriangle className="w-4 h-4" />}
                    {healthStatus[selectedIntegration.id]?.message || 'Checking...'}
                  </span>
                </div>
                <Button 
                  onClick={handleTestConnection} 
                  loading={isTesting}
                  variant={healthStatus[selectedIntegration.id]?.status === 'error' ? 'destructive' : 'default'}
                  className="gap-2 shadow-sm"
                >
                  {!isTesting && <RefreshCw className="w-4 h-4" />}
                  Test Connection
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-muted/10 border border-dashed border-border rounded-xl h-full flex flex-col items-center justify-center text-muted-foreground p-12 text-center">
              <Plug className="w-12 h-12 text-muted-foreground mb-4 opacity-30" />
              <h3 className="font-semibold text-lg text-foreground mb-1">No Integration Selected</h3>
              <p className="text-sm max-w-sm">Select an integration provider from the list to view its configuration, adjust API keys, and test connectivity.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CheckCircleIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);
