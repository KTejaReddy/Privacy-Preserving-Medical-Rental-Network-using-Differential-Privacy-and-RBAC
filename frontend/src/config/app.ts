export const appConfig = {
  name: 'MediShare Secure',
  subtitle: 'Privacy-Preserving Medical Equipment Rental Platform',
  version: '2.0.0',
  description: 'Enterprise healthcare equipment rental management with differential privacy',
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  useMockData: true,
  demoMode: true,
  defaultEpsilon: 1.0,
  defaultDelta: 1e-5,
  pagination: {
    defaultPageSize: 20,
    pageSizeOptions: [10, 20, 50, 100],
  },
  dateFormat: 'YYYY-MM-DD',
  timeFormat: 'HH:mm:ss',
  dateTimeFormat: 'YYYY-MM-DD HH:mm:ss',
} as const;
