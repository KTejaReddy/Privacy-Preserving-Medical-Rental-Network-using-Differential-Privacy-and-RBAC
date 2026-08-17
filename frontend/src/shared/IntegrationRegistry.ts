import React from 'react';
import { EventBus, PLATFORM_EVENTS } from './EventBus';

export type IntegrationStatus = 'unconfigured' | 'connected' | 'error' | 'disabled';

export interface IIntegration {
  id: string;
  name: string;
  version: string;
  description: string;
  icon?: string;

  // Lifecycle
  onRegister?: () => void;
  onEnable?: () => void;
  onDisable?: () => void;

  // Settings
  settingsComponent: React.FC;

  // Diagnostics
  checkHealth: () => Promise<{ status: IntegrationStatus; message?: string }>;
}

class IntegrationRegistryService {
  private integrations: Map<string, IIntegration> = new Map();

  register(integration: IIntegration) {
    if (this.integrations.has(integration.id)) {
      console.warn(`[IntegrationRegistry] Integration ${integration.id} is already registered.`);
      return;
    }
    this.integrations.set(integration.id, integration);
    
    if (integration.onRegister) integration.onRegister();

    // EventBus doesn't have an integration registered event yet, but we can reuse module event for now or add one later
    console.log(`[IntegrationRegistry] Successfully registered integration: ${integration.name} (v${integration.version})`);
  }

  getIntegrations(): IIntegration[] {
    return Array.from(this.integrations.values());
  }
}

export const IntegrationRegistry = new IntegrationRegistryService();
