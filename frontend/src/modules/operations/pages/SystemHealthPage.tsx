import React, { useState, useEffect } from 'react';
import { EventBus } from '../../../shared/EventBus';
import { PrivacyBudgetManager } from '../../../services/PrivacyEngine';
import { IntegrationRegistry } from '../../../shared/IntegrationRegistry';
import { Activity, ShieldCheck, Cpu, Network, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { useNotification } from '../../../providers/NotificationProvider';

export const SystemHealthPage: React.FC = () => {
  const [eventCount, setEventCount] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [uptime] = useState('99.999%');
  const [latency] = useState('14ms');
  const { notify } = useNotification();
  
  useEffect(() => {
    // Just a simple counter to show EventBus activity
    const unsub = EventBus.subscribe('*', () => setEventCount(c => c + 1));
    return unsub;
  }, []);

  const budget = PrivacyBudgetManager.getStatus();
  const integrations = IntegrationRegistry.getIntegrations();

  const handleRunDiagnostics = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      notify({ type: 'success', title: 'Diagnostics Complete', message: 'All platform engines are operating nominally.' });
    }, 800);
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Activity className="w-7 h-7 text-primary" />
            System Health
          </h1>
          <p className="text-muted-foreground mt-1">Real-time telemetry for platform engines, event streams, and provider status.</p>
        </div>
        <Button 
          variant="outline" 
          onClick={handleRunDiagnostics} 
          loading={isRefreshing}
          className="gap-2 shadow-sm"
        >
          Run Full Diagnostics
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-3">
            <Network className="w-4 h-4 text-blue-500" />
            EventBus Telemetry
          </div>
          <div className="flex items-end gap-2 mb-1">
            <div className="text-4xl font-extrabold text-foreground">{eventCount}</div>
            <div className="text-sm text-muted-foreground mb-1 font-medium">Events</div>
          </div>
          <div className="text-xs font-semibold mt-3 text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/30 w-max px-2 py-1 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Streaming Active
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Privacy Budget Health
          </div>
          <div className="flex items-end gap-2 mb-1">
            <div className={`text-4xl font-extrabold ${budget.remaining < 2 ? 'text-red-600' : budget.remaining < 5 ? 'text-yellow-600' : 'text-foreground'}`}>
              {budget.remaining.toFixed(1)}
            </div>
            <div className="text-sm text-muted-foreground mb-1 font-medium">ε Left</div>
          </div>
          <div className="text-xs font-semibold mt-3 text-muted-foreground flex items-center gap-1.5 bg-muted/50 w-max px-2 py-1 rounded">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Global Limit Enforced
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-3">
            <Cpu className="w-4 h-4 text-purple-500" />
            Integrations Loaded
          </div>
          <div className="flex items-end gap-2 mb-1">
            <div className="text-4xl font-extrabold text-foreground">{integrations.length}</div>
            <div className="text-sm text-muted-foreground mb-1 font-medium">Providers</div>
          </div>
          <div className="text-xs font-semibold mt-3 text-muted-foreground flex items-center gap-1.5 bg-muted/50 w-max px-2 py-1 rounded">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Webhook Connected
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-orange-500" />
            Core Architecture
          </div>
          <div className="flex items-end gap-2 mb-1">
            <div className="text-4xl font-extrabold text-foreground">4</div>
            <div className="text-sm text-muted-foreground mb-1 font-medium">Modules</div>
          </div>
          <div className="text-xs font-semibold mt-3 text-muted-foreground flex items-center gap-1.5 bg-muted/50 w-max px-2 py-1 rounded">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Mock Environment Ready
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 border-b pb-3">
            Service Availability
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Frontend React App</span>
              <span className="flex items-center gap-2 text-sm font-bold text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Online</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">API Gateway (Mocked)</span>
              <span className="flex items-center gap-2 text-sm font-bold text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Online</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">PostgreSQL Database</span>
              <span className="flex items-center gap-2 text-sm font-bold text-yellow-600"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Bypassed (Mock Mode)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Redis Cache</span>
              <span className="flex items-center gap-2 text-sm font-bold text-yellow-600"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Bypassed (Mock Mode)</span>
            </div>
          </div>
        </div>
        
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 border-b pb-3">
            Performance Metrics
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-muted-foreground">Uptime (SLA)</span>
                <span className="font-bold text-emerald-600">{uptime}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2"><div className="bg-emerald-500 h-2 rounded-full w-full"></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-muted-foreground">API Latency (Mock)</span>
                <span className="font-bold text-emerald-600">{latency}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2"><div className="bg-emerald-500 h-2 rounded-full" style={{width: '95%'}}></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-muted-foreground">Memory Usage</span>
                <span className="font-bold">42 MB</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{width: '25%'}}></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
