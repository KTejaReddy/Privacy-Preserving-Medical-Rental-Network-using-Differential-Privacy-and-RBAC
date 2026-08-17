export const env = {
  NODE_ENV: import.meta.env.MODE || 'development',
  IS_PROD: import.meta.env.PROD,
  IS_DEV: import.meta.env.DEV,
  
  API_URL: import.meta.env.VITE_API_URL || '/api/v1',
  
  APP_NAME: 'MediShare Secure',
  APP_VERSION: '1.0.0',
};

export const config = {
  env,
  api: {
    baseUrl: env.API_URL,
    timeout: 10000,
  },
  theme: {
    defaultTheme: 'system',
    storageKey: 'medishare-ui-theme',
  }
};
