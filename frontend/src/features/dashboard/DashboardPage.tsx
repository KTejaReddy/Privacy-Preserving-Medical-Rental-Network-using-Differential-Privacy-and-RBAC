import React, { useMemo } from 'react';
import { useIdentity } from '../../providers/IdentityProvider';
import { usePermission } from '../../providers/PermissionProvider';
import { ModuleRegistry } from '../../shared/ModuleRegistry';

export const DashboardPage: React.FC = () => {
  const { role } = useIdentity();
  const { hasPermission } = usePermission();
  
  const widgets = useMemo(() => {
    return ModuleRegistry.getDashboardWidgets().filter(widget => {
      if (widget.requiredPermission && !hasPermission(widget.requiredPermission.module, widget.requiredPermission.action)) {
        return false;
      }
      return true;
    });
  }, [hasPermission]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 bg-primary/5 dark:bg-primary/10 p-8 rounded-2xl border border-primary/10">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">
            Welcome back, {role}.
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Here's what's happening in your MediShare Secure environment today.
            Your privacy budget and operational security are monitored in real-time.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-semibold premium-shadow">
            Security Status: Optimal
          </span>
        </div>
      </div>
      
      {widgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-card rounded-xl border border-dashed border-border text-center">
          <div className="w-16 h-16 bg-muted rounded-full mb-4 flex items-center justify-center">
            <span className="text-2xl">📊</span>
          </div>
          <h3 className="text-xl font-medium mb-2">No Widgets Available</h3>
          <p className="text-muted-foreground max-w-md">
            You do not have permission to view any dashboard widgets, or no modules have registered widgets yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {widgets.map(widget => {
            const WidgetComponent = widget.component;
            return (
              <div 
                key={widget.id} 
                className={`col-span-1 md:col-span-2 ${widget.gridSpan === 4 ? 'lg:col-span-4' : `lg:col-span-${widget.gridSpan}`} transition-all duration-300 hover:z-10`}
              >
                <WidgetComponent />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
