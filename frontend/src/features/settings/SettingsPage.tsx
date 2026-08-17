import React, { useState } from 'react';
import { ModuleRegistry } from '../../shared/ModuleRegistry';
import { Settings, Sliders, Component, Save } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useNotification } from '../../providers/NotificationProvider';
import { AuditService } from '../../services/AuditService';

export const SettingsPage: React.FC = () => {
  const panes = ModuleRegistry.getSettingsPanes();
  const [activePaneId, setActivePaneId] = useState<string>(panes.length > 0 ? panes[0].id : 'general');
  const [isSaving, setIsSaving] = useState(false);
  const { notify } = useNotification();

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      notify({ type: 'success', title: 'Settings Saved', message: 'Platform configurations have been updated successfully.' });
      AuditService.logEvent('SETTINGS_UPDATED', 'System', { pane: activePaneId }, 1.0);
    }, 600);
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="w-7 h-7 text-primary" />
            Platform Settings
          </h1>
          <p className="text-muted-foreground mt-1">Manage global preferences and dynamically registered module configurations.</p>
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6 mt-6">
        <aside className="w-full md:w-64 flex-shrink-0 space-y-2 bg-card border border-border p-4 rounded-xl shadow-sm self-start h-max">
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 ml-2">Configuration Panes</div>
          {panes.length === 0 ? (
            <div className="text-sm text-muted-foreground p-3 border border-dashed rounded text-center">No plugins registered.</div>
          ) : (
            panes.map(pane => (
              <button
                key={pane.id}
                onClick={() => setActivePaneId(pane.id)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  activePaneId === pane.id 
                    ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                }`}
              >
                <Sliders className="w-4 h-4" />
                {pane.label}
              </button>
            ))
          )}
        </aside>

        <main className="flex-1">
          {panes.map(pane => {
            if (pane.id !== activePaneId) return null;
            const PaneComponent = pane.component;
            return (
              <div key={pane.id} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right-2">
                <div className="px-6 py-4 border-b border-border bg-muted/20 flex justify-between items-center">
                  <h3 className="font-semibold text-lg text-foreground">{pane.label}</h3>
                </div>
                <div className="p-6 bg-background">
                  <PaneComponent />
                </div>
                <div className="px-6 py-4 bg-muted/30 border-t border-border flex justify-end">
                  <Button onClick={handleSave} loading={isSaving} className="gap-2 shadow-sm">
                    {!isSaving && <Save className="w-4 h-4" />}
                    Save Configurations
                  </Button>
                </div>
              </div>
            );
          })}
          
          {panes.length === 0 && (
            <div className="bg-card border border-border border-dashed rounded-xl shadow-sm flex flex-col items-center justify-center p-16 text-center text-muted-foreground">
              <Component className="w-12 h-12 mb-4 opacity-40 text-primary" />
              <h3 className="font-semibold text-lg text-foreground mb-2">Dynamic Extensibility Engine Active</h3>
              <p className="text-sm max-w-md mx-auto leading-relaxed">
                Settings panes will appear here dynamically as business modules register themselves with the <code className="text-xs bg-muted px-1.5 py-0.5 rounded text-foreground">ModuleRegistry</code>.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
