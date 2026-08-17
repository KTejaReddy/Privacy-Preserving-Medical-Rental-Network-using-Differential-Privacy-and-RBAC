import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { ROUTES } from './shared/constants';
import { ErrorBoundary } from './shared/ErrorBoundary';
import { IdentityProvider } from './providers/IdentityProvider';
import { PermissionProvider } from './providers/PermissionProvider';
import { NotificationProvider } from './providers/NotificationProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { ModuleRegistry } from './shared/ModuleRegistry';
import { useIdentity } from './providers/IdentityProvider';
import { LoginPage } from './features/auth/LoginPage';

// Lazy loading for performance foundation
const PlaceholderPage = React.lazy(() => Promise.resolve({
  default: ({ title }: { title: string }) => (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <h1 className="text-3xl font-bold text-primary mb-2">{title}</h1>
      <p className="text-muted-foreground">This module is under construction.</p>
    </div>
  )
}));

const DashboardPage = React.lazy(() => import('./features/dashboard/DashboardPage').then(module => ({ default: module.DashboardPage })));
const SettingsPage = React.lazy(() => import('./features/settings/SettingsPage').then(module => ({ default: module.SettingsPage })));

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-full text-muted-foreground animate-pulse">
    Loading...
  </div>
);

export const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useIdentity();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
        <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
        
        {/* Dynamic Module Routes */}
        {ModuleRegistry.getRoutes().map((route, idx) => {
          const RouteElement = route.element;
          return (
            <Route key={idx} path={route.path} element={<RouteElement />} />
          );
        })}
        
        {/* Metadata routes */}
        <Route path={ROUTES.UNAUTHORIZED} element={<PlaceholderPage title="403 - Access Denied" />} />
        <Route path="*" element={<PlaceholderPage title="404 - Page Not Found" />} />
      </Route>
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <IdentityProvider>
          <PermissionProvider>
            <NotificationProvider>
              <BrowserRouter>
            <Suspense fallback={<LoadingFallback />}>
              <AppRoutes />
            </Suspense>
              </BrowserRouter>
            </NotificationProvider>
          </PermissionProvider>
        </IdentityProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;