import React from 'react';
import { IntegrationRegistry } from '../../../shared/IntegrationRegistry';
import type { IIntegration } from '../../../shared/IntegrationRegistry';

const MockStripeSettings: React.FC = () => (
  <div className="space-y-4">
    <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 p-4 rounded-md text-sm border border-yellow-200 dark:border-yellow-900">
      <strong>Educational Fallback Active:</strong> This is a mock Stripe provider. It simulates payment processing for equipment rentals without requiring real credit cards or API keys.
    </div>
    
    <div>
      <label className="block text-sm font-medium mb-1">Publishable Key (Mock)</label>
      <input type="text" disabled value="pk_test_mock_12345" className="w-full bg-muted border border-border rounded px-3 py-2 text-muted-foreground" />
    </div>
  </div>
);

const MockStripeIntegration: IIntegration = {
  id: 'stripe-mock',
  name: 'Stripe Payments (Mock)',
  version: '1.0.0',
  description: 'Simulates financial transactions for healthcare equipment rentals.',
  
  settingsComponent: MockStripeSettings,

  checkHealth: async () => {
    return { status: 'connected', message: 'Ready to process mock payments.' };
  }
};

IntegrationRegistry.register(MockStripeIntegration);
