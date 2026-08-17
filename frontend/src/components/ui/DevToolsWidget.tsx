import React, { useState, useEffect, useCallback } from 'react';
import { useIdentity } from '../../providers/IdentityProvider';
import { ModuleRegistry } from '../../shared/ModuleRegistry';
import { EventBus } from '../../shared/EventBus';

export const DevToolsWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { role } = useIdentity();
  const [eventLogs, setEventLogs] = useState<{ time: Date; event: string; payload: any }[]>([]);

  useEffect(() => {
    // Use proper subscribe pattern — NEVER monkey-patch publish
    // Subscribe to all named events via a wildcard-style catch-all subscriber
    // We subscribe to common platform events for diagnostics
    const events = [
      'SECURITY_PERMISSION_DENIED',
      'MODULE_REGISTERED',
      'DP_BUDGET_CONSUMED',
      'DP_BUDGET_RESET',
      'SECURITY_ENCRYPTION_FAILURE',
      'SIMULATION_PANDEMIC_SURGE',
      'RNT_EXTENDED',
    ];

    const addLog = (event: string) => (payload: any) => {
      // Use a functional update so this never captures stale state
      // and is safe to call from any async context
      setEventLogs(prev => [...prev, { time: new Date(), event, payload }].slice(-20));
    };

    const unsubscribers = events.map(event => EventBus.subscribe(event, addLog(event)));

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, []);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 z-50 bg-black/80 text-green-400 px-3 py-1 rounded shadow-lg text-xs font-mono opacity-40 hover:opacity-100 transition-opacity duration-200 border border-green-900"
      >
        ⚙ Dev Tools
      </button>
    );
  }

  const modules = ModuleRegistry.getRegisteredModules();

  return (
    <div className="fixed bottom-4 left-4 z-50 w-96 bg-card border border-border shadow-2xl rounded-xl flex flex-col font-mono text-xs overflow-hidden max-h-[80vh]">
      <div className="bg-muted/80 p-2 border-b border-border flex justify-between items-center font-bold">
        <span className="text-primary">⚙ Platform Diagnostics</span>
        <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground px-2">×</button>
      </div>

      <div className="overflow-auto p-4 space-y-4">
        <div>
          <h4 className="font-bold text-primary mb-1 border-b border-border pb-1">Identity Context</h4>
          <div>Active Role: <span className="text-green-500">{role}</span></div>
        </div>

        <div>
          <h4 className="font-bold text-primary mb-1 border-b border-border pb-1">Registered Modules ({modules.length})</h4>
          {modules.length === 0 ? <div className="text-muted-foreground">None</div> : (
            <ul className="space-y-1">
              {modules.map(m => (
                <li key={m.id}>
                  <strong className="text-foreground">{m.name}</strong>
                  <span className="text-muted-foreground"> v{m.version}</span>
                  <div className="text-[10px] text-muted-foreground ml-2">
                    Routes: {m.routes?.length || 0} | Widgets: {m.dashboardWidgets?.length || 0} | Nav: {m.navigation?.length || 0}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h4 className="font-bold text-primary mb-1 border-b border-border pb-1">
            Event Bus Log <span className="text-muted-foreground font-normal">(last 20)</span>
          </h4>
          {eventLogs.length === 0 ? <div className="text-muted-foreground italic">No events yet...</div> : (
            <div className="space-y-1">
              {[...eventLogs].reverse().map((log, i) => (
                <div key={i} className="text-[10px] border-b border-border/50 pb-1">
                  <span className="text-muted-foreground">{log.time.toLocaleTimeString()}</span>{' '}
                  <span className="text-yellow-400">{log.event}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
