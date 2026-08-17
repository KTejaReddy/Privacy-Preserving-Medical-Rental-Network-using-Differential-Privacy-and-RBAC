import React from 'react';
import type { IModule } from '../../shared/ModuleRegistry';
import { SecurityOverviewWidget } from './components/SecurityWidgets';

const SecurityDashboardPage = React.lazy(() => import('./pages/SecurityDashboardPage').then(m => ({ default: m.SecurityDashboardPage })));
const MLACSimulatorPage = React.lazy(() => import('./pages/MLACSimulatorPage').then(m => ({ default: m.MLACSimulatorPage })));
const AuditCenterPage = React.lazy(() => import('./pages/AuditCenterPage').then(m => ({ default: m.AuditCenterPage })));

export const SecurityModule: IModule = {
  id: 'security',
  name: 'Enterprise Security Center',
  version: '1.0.0',
  description: 'MLAC management, Audit Center, and Encryption configuration.',
  
  permissions: {
    'Admin': {
      'security': ['read', 'write'],
      'audit': ['read', 'export'],
      'mlac': ['read', 'simulate', 'write']
    },
    'Auditor': {
      'security': ['read'],
      'audit': ['read', 'export'],
      'mlac': ['read', 'simulate']
    }
  },

  dashboardWidgets: [
    { id: 'security-overview', component: SecurityOverviewWidget, gridSpan: 1 }
  ],

  routes: [
    { path: '/security', element: SecurityDashboardPage, requiredPermission: { module: 'security', action: 'read' } },
    { path: '/security/mlac', element: MLACSimulatorPage, requiredPermission: { module: 'mlac', action: 'simulate' } },
    { path: '/security/audit', element: AuditCenterPage, requiredPermission: { module: 'audit', action: 'read' } },
  ],

  navigation: [
    { id: 'nav-security', label: 'Security Dashboard', path: '/security', section: 'security', order: 100, requiredPermission: { module: 'security', action: 'read' } },
    { id: 'nav-mlac', label: 'MLAC Simulator', path: '/security/mlac', section: 'security', order: 110, requiredPermission: { module: 'mlac', action: 'simulate' } },
    { id: 'nav-audit', label: 'Audit Center', path: '/security/audit', section: 'security', order: 120, requiredPermission: { module: 'audit', action: 'read' } },
  ]
};
