import React from 'react';
import type { IModule } from '../../shared/ModuleRegistry';
import { HealthcareOverviewWidget } from './components/HealthcareWidgets';

const EquipmentCatalogPage = React.lazy(() => import('./pages/EquipmentCatalogPage').then(m => ({ default: m.EquipmentCatalogPage })));
const ActiveRentalsPage = React.lazy(() => import('./pages/ActiveRentalsPage').then(m => ({ default: m.ActiveRentalsPage })));
const PatientDirectoryPage = React.lazy(() => import('./pages/PatientDirectoryPage').then(m => ({ default: m.PatientDirectoryPage })));

export const HealthcareModule: IModule = {
  id: 'healthcare',
  name: 'Healthcare Core',
  version: '1.0.0',
  description: 'Core healthcare domain module managing equipment, patients, and rentals.',
  
  permissions: {
    'Hospital': {
      'equipment': ['read'],
      'rentals': ['read', 'write', 'approve'],
      'patients': ['read', 'write']
    },
    'Vendor': {
      'equipment': ['read', 'write'],
      'rentals': ['read']
    },
    'Admin': {
      'equipment': ['read', 'write', 'delete'],
      'rentals': ['read', 'write', 'delete', 'approve'],
      'patients': ['read', 'write']
    }
  },

  routes: [
    { path: '/equipment', element: EquipmentCatalogPage, requiredPermission: { module: 'equipment', action: 'read' } },
    { path: '/rentals', element: ActiveRentalsPage, requiredPermission: { module: 'rentals', action: 'read' } },
    { path: '/patients', element: PatientDirectoryPage, requiredPermission: { module: 'patients', action: 'read' } },
  ],

  navigation: [
    { id: 'nav-equipment', label: 'Equipment', path: '/equipment', section: 'general', order: 10, requiredPermission: { module: 'equipment', action: 'read' } },
    { id: 'nav-rentals', label: 'Rentals', path: '/rentals', section: 'general', order: 20, requiredPermission: { module: 'rentals', action: 'read' } },
    { id: 'nav-patients', label: 'Patients', path: '/patients', section: 'general', order: 30, requiredPermission: { module: 'patients', action: 'read' } },
  ],

  dashboardWidgets: [
    { id: 'healthcare-overview', component: HealthcareOverviewWidget, gridSpan: 2 }
  ],

  searchProviders: [
    {
      name: 'Equipment Catalog',
      search: async (query) => {
        // Placeholder fuzzy search behavior
        if ('wheelchair'.includes(query.toLowerCase())) {
          return [{ title: 'Premium Wheelchair', url: '/equipment/1', description: 'Available' }];
        }
        return [];
      }
    }
  ]
};
