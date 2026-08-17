import React, { useState } from 'react';
import { ROLES } from '../../../shared/constants';
import { ModuleRegistry } from '../../../shared/ModuleRegistry';
import { FormBuilder } from '../../../components/ui/FormBuilder';
import { z } from 'zod';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useNotification } from '../../../providers/NotificationProvider';
import { AuditService } from '../../../services/AuditService';

const simulatorSchema = z.object({
  role: z.string().min(1, 'Role is required'),
  module: z.string().min(1, 'Module is required'),
  action: z.string().min(1, 'Action is required'),
});

type SimulatorValues = z.infer<typeof simulatorSchema>;

export const MLACSimulatorPage: React.FC = () => {
  const [result, setResult] = useState<{ allowed: boolean; reason: string; matchedRole?: string; matchedAction?: string } | null>(null);
  const { notify } = useNotification();
  
  const rawMatrix = ModuleRegistry.getPermissions();
  // Ensure we get unique modules and actions even if some roles omit them
  const allModules = Array.from(new Set(Object.values(rawMatrix).flatMap(modules => Object.keys(modules))));
  const allActions = Array.from(new Set(Object.values(rawMatrix).flatMap(modules => Object.values(modules).flat())));

  const handleSubmit = (data: SimulatorValues) => {
    // Audit the fact that a simulation was run
    AuditService.logEvent('MLAC_SIMULATION_RUN', 'Security', { simulated_role: data.role, target: `${data.module}:${data.action}` }, 2.0);
    notify({ type: 'info', title: 'Simulation Complete', message: `Evaluated policy for ${data.role}` });

    // Actual RBAC logic lookup
    if (data.role === ROLES.SUPER_ADMIN) {
      setResult({
        allowed: true,
        reason: 'Super Admin inherently bypasses all granular MLAC constraints.',
        matchedRole: data.role
      });
      return;
    }

    const rolePermissions = rawMatrix[data.role];
    if (!rolePermissions) {
      setResult({ allowed: false, reason: `Role '${data.role}' is not defined in the MLAC matrix.`, matchedRole: data.role });
      return;
    }

    const moduleActions = rolePermissions[data.module];
    if (!moduleActions) {
      setResult({ allowed: false, reason: `Role '${data.role}' has no permissions assigned for module '${data.module}'.`, matchedRole: data.role });
      return;
    }

    if (moduleActions.includes(data.action) || moduleActions.includes('*')) {
      setResult({
        allowed: true,
        reason: `Explicit ALLOW rule matched.`,
        matchedRole: data.role,
        matchedAction: data.action
      });
    } else {
      setResult({
        allowed: false,
        reason: `Implicit DENY. Action '${data.action}' not found in allowed actions [${moduleActions.join(', ')}].`,
        matchedRole: data.role,
        matchedAction: data.action
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">MLAC Simulator</h1>
        <p className="text-muted-foreground mt-1">Test Multi-Level Access Control policies interactively without altering live data.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-lg mb-6 flex items-center gap-2 text-foreground">
            <ShieldAlert className="w-5 h-5 text-primary" />
            Simulation Parameters
          </h3>
          <FormBuilder<SimulatorValues>
            schema={simulatorSchema}
            onSubmit={handleSubmit}
            submitText="Run Policy Simulation"
            fields={[
              { name: 'role', label: 'Assume Role', type: 'select', options: Object.values(ROLES).map(r => ({ label: r, value: r })) },
              { name: 'module', label: 'Target Module', type: 'select', options: allModules.map(m => ({ label: m, value: m })) },
              { name: 'action', label: 'Requested Action', type: 'select', options: allActions.map(a => ({ label: a, value: a })) }
            ]}
          />
        </div>

        <div className="bg-card border border-border rounded-xl shadow-sm flex flex-col overflow-hidden hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-lg p-6 pb-4 border-b bg-muted/20 flex items-center gap-2 text-foreground">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            Simulation Output Terminal
          </h3>
          <div className="p-6 flex-1 bg-gray-950 text-green-400 font-mono text-sm overflow-auto">
            {result ? (
              <div className="space-y-3 animate-in slide-in-from-bottom-2">
                <div className="flex gap-2">
                  <span className="text-gray-500 font-semibold">[SYSTEM]</span> 
                  Evaluating policy request...
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-gray-500 font-semibold">[RESULT]</span> 
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${result.allowed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {result.allowed ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                  </span>
                </div>
                <div className="flex gap-2 text-gray-300 mt-4 border-t border-gray-800 pt-4">
                  <span className="w-32 font-bold text-gray-500">Reasoning:</span> {result.reason}
                </div>
                {result.matchedRole && (
                  <div className="flex gap-2 text-gray-300">
                    <span className="w-32 font-bold text-gray-500">Subject Role:</span> {result.matchedRole}
                  </div>
                )}
                {result.matchedAction && (
                  <div className="flex gap-2 text-gray-300">
                    <span className="w-32 font-bold text-gray-500">Target Action:</span> {result.matchedAction}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-600 italic flex items-center justify-center h-full">
                Awaiting simulation parameters...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
