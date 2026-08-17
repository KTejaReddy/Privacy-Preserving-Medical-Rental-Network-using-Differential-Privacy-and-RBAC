import React from 'react';
import type { IModule } from '../../shared/ModuleRegistry';

const SystemHealthPage = React.lazy(() => import('./pages/SystemHealthPage').then(m => ({ default: m.SystemHealthPage })));
const IntegrationDashboardPage = React.lazy(() => import('./pages/IntegrationDashboardPage').then(m => ({ default: m.IntegrationDashboardPage })));
const TrainerModePage = React.lazy(() => import('./pages/TrainerModePage').then(m => ({ default: m.TrainerModePage })));

// Registering default mock integrations automatically
import './integrations/MockSMTP';
import './integrations/MockStripe';

export const OperationsModule: IModule = {
  id: 'operations',
  name: 'Enterprise Operations',
  version: '1.0.0',
  description: 'Integration Hub, System Health, and Trainer Mode for demonstrations.',
  
  permissions: {
    'Admin': {
      'operations': ['read', 'write', 'configure'],
    },
    'Auditor': {
      'operations': ['read'],
    },
  },

  routes: [
    { path: '/operations/health', element: SystemHealthPage, requiredPermission: { module: 'operations', action: 'read' } },
    { path: '/operations/integrations', element: IntegrationDashboardPage, requiredPermission: { module: 'operations', action: 'configure' } },
    { path: '/operations/trainer', element: TrainerModePage, requiredPermission: { module: 'operations', action: 'write' } },
  ],

  navigation: [
    { id: 'nav-health', label: 'System Health', path: '/operations/health', section: 'admin', order: 300, requiredPermission: { module: 'operations', action: 'read' } },
    { id: 'nav-integrations', label: 'Integrations', path: '/operations/integrations', section: 'admin', order: 310, requiredPermission: { module: 'operations', action: 'configure' } },
    { id: 'nav-trainer', label: 'Trainer Mode', path: '/operations/trainer', section: 'admin', order: 320, requiredPermission: { module: 'operations', action: 'write' } },
  ]
};
