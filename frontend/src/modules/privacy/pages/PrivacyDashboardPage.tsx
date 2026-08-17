import React, { useEffect, useState } from 'react';
import { PrivacyBudgetManager, PrivacyEngine } from '../../../services/PrivacyEngine';
import { EventBus } from '../../../shared/EventBus';
import { PrivacyLevel, PrivacyLevelColors } from '../../../shared/DataClassification';
import { ClassificationBadge } from '../../../components/ui/ClassificationBadge';
import { Button } from '../../../components/ui/button';
import { ShieldCheck, RefreshCcw, GraduationCap, EyeOff } from 'lucide-react';
import { useNotification } from '../../../providers/NotificationProvider';
import { AuditService } from '../../../services/AuditService';
import { ConfirmDialog } from '../../../components/ui/confirm-dialog';

export const PrivacyDashboardPage: React.FC = () => {
  const [budgetStatus, setBudgetStatus] = useState(PrivacyBudgetManager.getStatus());
  const mechanism = PrivacyEngine.getActiveMechanism();
  const { notify } = useNotification();
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  useEffect(() => {
    const unsub1 = EventBus.subscribe('DP_BUDGET_CONSUMED', () => setBudgetStatus(PrivacyBudgetManager.getStatus()));
    const unsub2 = EventBus.subscribe('DP_BUDGET_RESET', () => setBudgetStatus(PrivacyBudgetManager.getStatus()));
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const percentage = Math.min(100, Math.round((budgetStatus.consumed / budgetStatus.totalBudget) * 100));

  const handleResetBudget = () => {
    PrivacyBudgetManager.resetBudget();
    AuditService.logEvent('PRIVACY_BUDGET_RESET', 'Privacy', { newBudget: budgetStatus.totalBudget }, 8.0);
    notify({ type: 'success', title: 'Budget Reset', message: 'Global privacy budget has been fully restored.' });
    setIsResetConfirmOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <EyeOff className="w-7 h-7 text-primary" />
            Privacy Center
          </h1>
          <p className="text-muted-foreground mt-1">Manage global epsilon (ε) budgets and configure Differential Privacy noise mechanisms.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Privacy Budget Widget */}
        <div className="lg:col-span-2 bg-card border border-border p-6 rounded-xl shadow-sm flex flex-col hover:shadow-md transition-all">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="font-semibold text-lg flex items-center gap-2">Global Privacy Budget (ε)</h3>
              <p className="text-sm text-muted-foreground mt-1">The cumulative privacy loss permitted across all analytical queries.</p>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setIsResetConfirmOpen(true)}
              className="gap-2 text-xs h-9"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              Reset Budget
            </Button>
          </div>
          
          <div className="flex-1 flex flex-col justify-center w-full">
            <div className="flex justify-between items-end mb-3">
              <span className={`text-4xl font-extrabold tracking-tight ${percentage > 90 ? 'text-red-600 dark:text-red-500' : percentage > 75 ? 'text-yellow-600 dark:text-yellow-500' : 'text-primary'}`}>
                {budgetStatus.consumed.toFixed(2)} <span className="text-2xl font-semibold opacity-80">ε</span>
              </span>
              <span className="text-muted-foreground font-medium">/ {budgetStatus.totalBudget.toFixed(2)} ε MAX</span>
            </div>
            
            <div className="w-full bg-muted/60 rounded-full h-5 overflow-hidden relative shadow-inner">
              <div 
                className={`h-full absolute left-0 top-0 transition-all duration-700 ease-out ${
                  percentage > 90 ? 'bg-red-500' : percentage > 75 ? 'bg-yellow-500' : 'bg-primary'
                }`}
                style={{ width: `${percentage}%` }}
              >
                {/* Glossy overlay effect for premium look */}
                <div className="absolute inset-0 bg-white/20 w-full h-1/2"></div>
              </div>
            </div>
            
            <div className="flex justify-between text-xs font-semibold text-muted-foreground mt-3 uppercase tracking-wider">
              <span>0 (Absolute Privacy)</span>
              <span>{percentage}% Consumed</span>
              <span>{budgetStatus.totalBudget} (Exhaustion)</span>
            </div>
          </div>
        </div>

        {/* Active Mechanism */}
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-all flex flex-col">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            Active Mechanism
          </h3>
          <div className="flex-1 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 border border-blue-200 dark:border-blue-900 p-5 rounded-xl flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-bold text-lg tracking-tight">{mechanism.name}</span>
            </div>
            <p className="text-sm opacity-90 leading-relaxed font-medium">{mechanism.description}</p>
          </div>
        </div>
      </div>

      {/* Educational Overlay - Why Budget Matters */}
      <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 p-8 rounded-xl shadow-sm hover:shadow-md transition-all">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="bg-indigo-100 dark:bg-indigo-900/50 p-4 rounded-full">
            <GraduationCap className="w-8 h-8 text-indigo-700 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-indigo-900 dark:text-indigo-300 tracking-tight">Why do we track an "Epsilon" (ε) Budget?</h3>
            <p className="text-indigo-800 dark:text-indigo-200/80 mt-3 text-sm leading-relaxed font-medium max-w-4xl">
              Every time a statistical query is executed against sensitive datasets (e.g., patient records), a tiny fraction of privacy is "lost" due to the mathematically inevitable risk of reconstruction attacks. Differential Privacy rigorously quantifies this loss as Epsilon (ε). <br/><br/>
              By enforcing a <strong className="text-indigo-950 dark:text-indigo-100">Global Privacy Budget</strong>, the platform provides a mathematical guarantee that an attacker can <i>never</i> confidently reconstruct a specific patient's record—even if they submit millions of crafted queries. Once the budget is exhausted, the DP Engine automatically rejects further analytical operations until the security window resets.
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog 
        open={isResetConfirmOpen}
        onOpenChange={setIsResetConfirmOpen}
        title="Reset Global Privacy Budget?"
        description="Resetting the epsilon budget will immediately re-enable statistical queries. Ensure this complies with your daily regulatory allowances."
        variant="warning"
        confirmLabel="Force Reset"
        onConfirm={handleResetBudget}
      />
    </div>
  );
};
