# Platform Architecture & Module Development Guide

## The Platform Micro-Kernel
The core of this application is a **domain-agnostic Micro-Kernel**. It provides the fundamental infrastructure (Routing, Navigation, Event Bus, Permissions, Command Palette, Layout) without containing any specific business logic.

Healthcare features (Equipment, Patients, Rentals) exist strictly as **Modules** that plug into this kernel.

## Architecture Components

### 1. Module Registry (`ModuleRegistry.ts`)
The central hub for all plugins. Modules call `ModuleRegistry.register()` to inject their capabilities into the platform shell.
- **Routes**: Automatically injected into the React Router tree.
- **Navigation**: Rendered in the sidebar based on permissions.
- **Dashboard Widgets**: Displayed dynamically on the home page.
- **Search Providers**: Queried by the Command Palette (Ctrl+K).
- **Settings Panes**: Added to the centralized Settings page.

### 2. Event Bus (`EventBus.ts`)
A lightweight Pub/Sub system for cross-module communication. 
Modules should **never import each other directly**. Instead, they subscribe to events:
```typescript
EventBus.subscribe('auth.role_changed', (payload) => {
  console.log('Role changed to:', payload.role);
});

EventBus.publish('equipment.rented', { equipmentId: 'EQ-1234' });
```

### 3. Integration Framework (`IntegrationRegistry.ts`)
Used for registering third-party technical integrations (e.g., SMTP, OpenAI, Stripe) that modules can depend on.

### 4. Shared Services (`services/interfaces.ts`)
Abstract contracts for core platform capabilities:
- `IAuditService`
- `IAnalyticsService`
- `IPrivacyService`
- `INotificationService`

## Module Development Contract (`IModule`)

To create a new module, implement the `IModule` interface and register it in the application entry point (`main.tsx`).

```typescript
import { IModule } from '../../shared/ModuleRegistry';

export const MyCustomModule: IModule = {
  id: 'my-custom-module',
  name: 'Custom Domain',
  version: '1.0.0',
  description: 'A new domain plugged into the platform.',
  
  permissions: {
    'Admin': {
      'customEntity': ['read', 'write', 'delete']
    }
  },
  
  routes: [
    { path: '/custom', element: MyReactPage, requiredPermission: { module: 'customEntity', action: 'read' } }
  ],
  
  navigation: [
    { id: 'nav-custom', label: 'Custom Domain', path: '/custom', section: 'general', order: 50 }
  ]
};
```

## Zero Domain Leakage Rule
**Never** add domain-specific types, hardcoded roles, or business entities into the `src/layouts`, `src/components/ui`, or `src/shared` directories. All business logic must live inside `src/modules/<domain>/`.
