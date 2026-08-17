import React from 'react';
import type { IModule } from '../../shared/ModuleRegistry';

const PrivacyDashboardPage = React.lazy(() => import('./pages/PrivacyDashboardPage').then(m => ({ default: m.PrivacyDashboardPage })));
const PrivacyLabPage = React.lazy(() => import('./pages/PrivacyLabPage').then(m => ({ default: m.PrivacyLabPage })));
const ProtectedReportsPage = React.lazy(() => import('./pages/ProtectedReportsPage').then(m => ({ default: m.ProtectedReportsPage })));

export const PrivacyModule: IModule = {
  id: 'privacy',
  name: 'Privacy Intelligence Platform',
  version: '1.0.0',
  description: 'Differential Privacy Engine, Budget Management, and Interactive Learning.',
  
  permissions: {
    'Admin': {
      'privacy': ['read', 'write', 'configure'],
    },
    'Auditor': {
      'privacy': ['read', 'export'],
    },
    'Hospital': {
      'privacy': ['read', 'query'],
    }
  },

  routes: [
    { path: '/privacy', element: PrivacyDashboardPage, requiredPermission: { module: 'privacy', action: 'read' } },
    { path: '/privacy/lab', element: PrivacyLabPage, requiredPermission: { module: 'privacy', action: 'read' } },
    { path: '/privacy/reports', element: ProtectedReportsPage, requiredPermission: { module: 'privacy', action: 'query' } },
  ],

  navigation: [
    { id: 'nav-privacy', label: 'Privacy Center', path: '/privacy', section: 'security', order: 200, requiredPermission: { module: 'privacy', action: 'read' } },
    { id: 'nav-privacy-lab', label: 'Privacy Lab', path: '/privacy/lab', section: 'security', order: 210, requiredPermission: { module: 'privacy', action: 'read' } },
    { id: 'nav-privacy-reports', label: 'Protected Reports', path: '/privacy/reports', section: 'security', order: 220, requiredPermission: { module: 'privacy', action: 'query' } },
  ]
};
