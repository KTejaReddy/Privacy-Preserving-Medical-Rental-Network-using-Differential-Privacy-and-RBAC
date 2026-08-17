# Enterprise Platform Core - API Documentation (v1.0)

This document serves as the official API contract for the Platform Core Framework. Business modules must integrate with the platform strictly through these defined contracts.

## 1. Module Registration Contract (`IModule`)

To register a new business module, you must implement the `IModule` interface and register it via `ModuleRegistry.register()`.

```typescript
export interface IModule {
  id: string;
  name: string;
  version: string;
  description: string;
  
  // Lifecycle Hooks
  onRegister?: () => void;
  onEnable?: () => void;
  onDisable?: () => void;

  // Artifacts
  routes?: RouteDefinition[];
  navigation?: NavigationItem[];
  dashboardWidgets?: DashboardWidget[];
  searchProviders?: SearchProvider[];
  settingsPanes?: SettingsPane[];
  
  // Permissions Matrix (Role -> Module -> Actions)
  permissions?: Record<string, Record<string, PermissionAction[]>>;
}
```

### 1.1 Navigation Registration
Navigation items automatically render in the main sidebar based on role permissions.

```typescript
export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon?: string;
  section: 'general' | 'security' | 'settings' | 'admin' | string;
  order: number;
  requiredPermission?: {
    module: string;
    action: string;
  };
}
```

### 1.2 Dashboard Widget Registration
Widgets are dynamically injected into the home dashboard.

```typescript
export interface DashboardWidget {
  id: string;
  component: React.FC;
  gridSpan: number; // Tailwinds col-span (1-4)
  requiredPermission?: { module: string; action: string; };
}
```

### 1.3 Settings Pane Registration
Modules can inject their configuration UI directly into the platform settings menu.

```typescript
export interface SettingsPane {
  id: string;
  label: string;
  component: React.FC;
  order: number;
}
```

---

## 2. Global Search Engine Provider API

Modules should expose their searchable entities (e.g., Equipment, Patients) via the `searchProviders` array in `IModule`. The platform aggregates these and exposes them to the Command Palette (`Ctrl+K`).

```typescript
export interface SearchProvider {
  name: string;
  search: (query: string) => Promise<Array<{ title: string; url: string; description?: string }>>;
}
```

---

## 3. Event Bus API (`EventBus.ts`)

The Event Bus enables decoupled inter-module communication. Modules must not import components from other modules directly.

### Subscribe
```typescript
const unsubscribe = EventBus.subscribe('equipment.rented', (payload) => {
    console.log(payload.equipmentId);
});
// Call unsubscribe() during cleanup
```

### Publish
```typescript
EventBus.publish('equipment.rented', { equipmentId: 'EQ-100' });
```

### Core Platform Events
- `identity.role_changed`: Fired when the Demo Identity Switcher alters the active role.
- `theme.changed`: Fired when Light/Dark mode changes.
- `module.registered`: Fired when the Module Registry accepts a new plugin.

---

## 4. Shared Service Contracts

Abstract service interfaces are defined in `src/services/interfaces.ts`. Modules should depend on these interfaces, not concrete implementations.

### `IAuditService`
```typescript
logEvent(action: string, module: string, details?: any): Promise<void>;
getAuditLogs(filters?: any): Promise<any[]>;
```

### `IPrivacyService`
```typescript
getEpsilonBudget(): Promise<number>;
applyNoise(data: number, epsilon: number): number;
```

### `INotificationService`
```typescript
sendEmail(to: string, template: string, context: any): Promise<boolean>;
```

---

## 5. Integration Framework (`IIntegration`)

Third-party integrations (e.g., SMTP, OpenAI) implement `IIntegration` and register via `IntegrationRegistry`.

```typescript
export interface IIntegration {
  id: string;
  name: string;
  version: string;
  
  // Renders inside the Settings > Integrations pane
  settingsComponent: React.FC;

  // Diagnostics
  checkHealth: () => Promise<{ status: IntegrationStatus; message?: string }>;
}
```

---

## 6. UI Component Framework

Modules MUST use the following platform-provided generic components located in `src/components/ui/` rather than building their own:

- **DataGrid**: Generic table wrapper handling pagination, fuzzy searching, and sorting.
- **FormBuilder**: Zod/React Hook Form factory for declarative schema-driven forms.
- **Card**: Base container with standardized elevation and radius tokens.
- **Button**: Theme-aware interactions with disabled/loading states.
- **DevToolsWidget**: Automatically inspects loaded modules and event logs.

> [!WARNING]
> Backward Compatibility Guarantee: Signatures for the `IModule` contract, Shared Services, and Event Bus will not introduce breaking changes without a major version bump. All future business logic must adapt to this v1.0 standard.
