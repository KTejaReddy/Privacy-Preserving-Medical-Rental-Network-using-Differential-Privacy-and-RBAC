import React, { useState } from 'react';
import { EventBus } from '../../../shared/EventBus';
import { PrivacyBudgetManager } from '../../../services/PrivacyEngine';
import { useNotification } from '../../../providers/NotificationProvider';
import { GraduationCap, Zap, ShieldAlert, Activity, RefreshCcw } from 'lucide-react';
import { AuditService } from '../../../services/AuditService';

export const TrainerModePage: React.FC = () => {
  const { notify } = useNotification();
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulateExhaustion = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      const currentStatus = PrivacyBudgetManager.getStatus();
      if (currentStatus.remaining > 0) {
        try {
          PrivacyBudgetManager.consumeBudget(currentStatus.remaining, 'trainer_simulation');
        } catch (e) {}
      }
      notify({
        type: 'warning',
        title: 'Simulation Active',
        message: 'Privacy Budget artificially exhausted. The system should now block DP queries.'
      });
      AuditService.logEvent('TRAINER_BUDGET_EXHAUSTED', 'Operations', { reason: 'Academic Simulation' }, 5.0);
    }, 400);
  };

  const handleSimulatePandemic = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      EventBus.publish('SIMULATION_PANDEMIC_SURGE', {});
      notify({
        type: 'info',
        title: 'Scenario Triggered',
        message: 'Pandemic Surge scenario initialized. Equipment availability dropping rapidly.'
      });
      AuditService.logEvent('TRAINER_PANDEMIC_SURGE', 'Operations', { reason: 'Academic Simulation' }, 5.0);
    }, 400);
  };

  const handleSimulateSecurityBreach = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      EventBus.publish('SECURITY_PERMISSION_DENIED', {
        module: 'equipment', action: 'delete', role: 'Staff', reason: 'Trainer Simulation'
      });
      EventBus.publish('SECURITY_PERMISSION_DENIED', {
        module: 'patients', action: 'delete', role: 'Vendor', reason: 'Trainer Simulation'
      });
      notify({
        type: 'error',
        title: 'Breach Simulated',
        message: 'High-risk audit events injected into the stream.'
      });
      AuditService.logEvent('TRAINER_SECURITY_BREACH', 'Operations', { reason: 'Academic Simulation' }, 9.0);
    }, 400);
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <GraduationCap className="w-7 h-7 text-primary" />
            Trainer Mode
          </h1>
          <p className="text-muted-foreground mt-1">Specialized tools for academic demonstrations. Inject events and run scenarios without modifying core code.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 border-b pb-3 text-foreground">
            <ShieldAlert className="w-5 h-5 text-orange-500" />
            Security & Privacy Injections
          </h3>
          <div className="space-y-4">
            <button 
              disabled={isSimulating}
              onClick={handleSimulateExhaustion} 
              className="w-full bg-red-50 text-red-800 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-900/50 px-5 py-4 rounded-xl text-left flex justify-between items-center transition-all duration-200 active:scale-95 disabled:opacity-50"
            >
              <div>
                <div className="font-bold tracking-tight">Exhaust Privacy Budget</div>
                <div className="text-xs opacity-80 mt-1 font-medium">Drains global ε to 0 to demonstrate DP query blocking in Protected Reports.</div>
              </div>
              <Zap className="w-5 h-5 opacity-60" />
            </button>
            <button 
              disabled={isSimulating}
              onClick={handleSimulateSecurityBreach} 
              className="w-full bg-orange-50 text-orange-800 hover:bg-orange-100 dark:bg-orange-950/40 dark:text-orange-400 dark:hover:bg-orange-900/50 border border-orange-200 dark:border-orange-900/50 px-5 py-4 rounded-xl text-left flex justify-between items-center transition-all duration-200 active:scale-95 disabled:opacity-50"
            >
              <div>
                <div className="font-bold tracking-tight">Trigger MLAC Denials</div>
                <div className="text-xs opacity-80 mt-1 font-medium">Injects high-risk Permission Denied events directly into the Audit log ledger.</div>
              </div>
              <ShieldAlert className="w-5 h-5 opacity-60" />
            </button>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 border-b pb-3 text-foreground">
            <Activity className="w-5 h-5 text-blue-500" />
            Domain Scenarios
          </h3>
          <div className="space-y-4">
            <button 
              disabled={isSimulating}
              onClick={handleSimulatePandemic} 
              className="w-full bg-blue-50 text-blue-800 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-900/50 px-5 py-4 rounded-xl text-left flex justify-between items-center transition-all duration-200 active:scale-95 disabled:opacity-50"
            >
              <div>
                <div className="font-bold tracking-tight">Pandemic Surge Scenario</div>
                <div className="text-xs opacity-80 mt-1 font-medium">Rapidly converts all Available Respiratory equipment to Rented status.</div>
              </div>
              <Activity className="w-5 h-5 opacity-60" />
            </button>
            <button 
              disabled={isSimulating}
              onClick={() => window.location.reload()} 
              className="w-full bg-green-50 text-green-800 hover:bg-green-100 dark:bg-green-950/40 dark:text-green-400 dark:hover:bg-green-900/50 border border-green-200 dark:border-green-900/50 px-5 py-4 rounded-xl text-left flex justify-between items-center transition-all duration-200 active:scale-95 disabled:opacity-50"
            >
              <div>
                <div className="font-bold tracking-tight">Hard Reset Environment</div>
                <div className="text-xs opacity-80 mt-1 font-medium">Forces a browser reload to restore the mock database and reset the privacy budget.</div>
              </div>
              <RefreshCcw className="w-5 h-5 opacity-60" />
            </button>
          </div>
        </div>
      </div>

      {/* Educational Overlay */}
      <div className="bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50 p-8 rounded-xl mt-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="bg-purple-100 dark:bg-purple-900/50 p-4 rounded-full">
            <GraduationCap className="w-8 h-8 text-purple-700 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-purple-900 dark:text-purple-300 tracking-tight">How Trainer Mode Works</h3>
            <div className="text-purple-800 dark:text-purple-200/80 mt-3 text-sm space-y-3 font-medium leading-relaxed max-w-4xl">
              <p>This module uses the <strong className="text-purple-950 dark:text-purple-100">EventBus</strong> architecture established in Phase 2 to trigger system-wide reactions without coupling directly to the business logic.</p>
              <p>For example, exhausting the privacy budget here uses the exact same `PrivacyEngine` API that normal workflows use. The resulting `SECURITY_PERMISSION_DENIED` cascade is mathematically identical to a real attacker draining the budget.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
