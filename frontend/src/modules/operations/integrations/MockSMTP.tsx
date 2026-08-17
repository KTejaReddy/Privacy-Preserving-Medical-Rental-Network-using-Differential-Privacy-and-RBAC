import React from 'react';
import { IntegrationRegistry } from '../../../shared/IntegrationRegistry';
import type { IIntegration } from '../../../shared/IntegrationRegistry';

const MockSMTPSettings: React.FC = () => (
  <div className="space-y-4">
    <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 p-4 rounded-md text-sm border border-yellow-200 dark:border-yellow-900">
      <strong>Educational Fallback Active:</strong> This is a mock SMTP provider. It will intercept all outgoing emails and print them to the application console instead of sending them over the internet. No API keys are required for demonstrations.
    </div>
    
    <div>
      <label className="block text-sm font-medium mb-1">Mock Host</label>
      <input type="text" disabled value="smtp.medishare-mock.internal" className="w-full bg-muted border border-border rounded px-3 py-2 text-muted-foreground" />
    </div>
    
    <div>
      <label className="block text-sm font-medium mb-1">Mock Port</label>
      <input type="text" disabled value="587" className="w-full bg-muted border border-border rounded px-3 py-2 text-muted-foreground" />
    </div>
  </div>
);

const MockSMTPIntegration: IIntegration = {
  id: 'smtp-mock',
  name: 'SMTP Mailer (Mock)',
  version: '1.0.0',
  description: 'Intercepts transactional emails (e.g., Rental Approvals) for safe academic demonstrations.',
  
  settingsComponent: MockSMTPSettings,

  checkHealth: async () => {
    return { status: 'connected', message: 'Mock provider is active and intercepting emails.' };
  }
};

IntegrationRegistry.register(MockSMTPIntegration);
