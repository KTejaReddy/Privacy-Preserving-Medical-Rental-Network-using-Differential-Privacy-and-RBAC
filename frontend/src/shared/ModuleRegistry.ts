import React from 'react';
import type { PermissionModule, PermissionAction } from '../providers/PermissionProvider';
import { EventBus, PLATFORM_EVENTS } from './EventBus';

export interface RouteDefinition {
  path: string;
  element: React.LazyExoticComponent<React.FC> | React.FC;
  requiredPermission?: {
    module: PermissionModule;
    action: PermissionAction;
  };
}

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon?: string;
  requiredPermission?: {
    module: PermissionModule;
    action: PermissionAction;
  };
  section: 'general' | 'security' | 'settings' | 'admin' | string;
  order: number;
}

export interface DashboardWidget {
  id: string;
  component: React.FC;
  gridSpan: number;
  requiredPermission?: {
    module: PermissionModule;
    action: PermissionAction;
  };
}

export interface SearchProvider {
  name: string;
  search: (query: string) => Promise<Array<{ title: string; url: string; description?: string }>>;
}

export interface SettingsPane {
  id: string;
  label: string;
  component: React.FC;
  order: number;
}

export interface IModule {
  id: string;
  name: string;
  version: string;
  description: string;
  
  // Lifecycle
  onRegister?: () => void;
  onEnable?: () => void;
  onDisable?: () => void;

  // Artifacts
  routes?: RouteDefinition[];
  navigation?: NavigationItem[];
  dashboardWidgets?: DashboardWidget[];
  searchProviders?: SearchProvider[];
  settingsPanes?: SettingsPane[];
  
  // Permissions Matrix Registration
  // Record<RoleName, Record<ModuleName, Actions[]>>
  permissions?: Record<string, Record<string, PermissionAction[]>>;
}

class Registry {
  private modules: Map<string, IModule> = new Map();

  register(module: IModule) {
    if (this.modules.has(module.id)) {
      console.warn(`[ModuleRegistry] Module ${module.id} is already registered.`);
      return;
    }
    this.modules.set(module.id, module);
    
    if (module.onRegister) module.onRegister();
    if (module.onEnable) module.onEnable(); // Auto enable for now

    EventBus.publish(PLATFORM_EVENTS.MODULE_REGISTERED, { moduleId: module.id });
    console.log(`[ModuleRegistry] Successfully registered module: ${module.name} (v${module.version})`);
  }

  getRoutes(): RouteDefinition[] {
    return Array.from(this.modules.values()).flatMap(m => m.routes || []);
  }

  getNavigation(): NavigationItem[] {
    return Array.from(this.modules.values())
      .flatMap(m => m.navigation || [])
      .sort((a, b) => a.order - b.order);
  }

  getDashboardWidgets(): DashboardWidget[] {
    return Array.from(this.modules.values()).flatMap(m => m.dashboardWidgets || []);
  }

  getSearchProviders(): SearchProvider[] {
    return Array.from(this.modules.values()).flatMap(m => m.searchProviders || []);
  }

  getSettingsPanes(): SettingsPane[] {
    return Array.from(this.modules.values())
      .flatMap(m => m.settingsPanes || [])
      .sort((a, b) => a.order - b.order);
  }

  getPermissions(): Record<string, Record<string, PermissionAction[]>> {
    const combinedPermissions: Record<string, Record<string, PermissionAction[]>> = {};
    
    Array.from(this.modules.values()).forEach(m => {
      if (m.permissions) {
        for (const [role, modules] of Object.entries(m.permissions)) {
          if (!combinedPermissions[role]) combinedPermissions[role] = {};
          
          for (const [moduleName, actions] of Object.entries(modules)) {
            if (!combinedPermissions[role][moduleName]) {
              combinedPermissions[role][moduleName] = [];
            }
            combinedPermissions[role][moduleName] = Array.from(new Set([
              ...combinedPermissions[role][moduleName],
              ...actions
            ]));
          }
        }
      }
    });

    return combinedPermissions;
  }

  getRegisteredModules(): IModule[] {
    return Array.from(this.modules.values());
  }
}

export const ModuleRegistry = new Registry();
