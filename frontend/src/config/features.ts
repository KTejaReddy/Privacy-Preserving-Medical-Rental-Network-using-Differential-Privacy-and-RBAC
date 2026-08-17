export type FeatureFlag = 
  | 'enableDifferentialPrivacy'
  | 'enableAuditLogs'
  | 'enableNotifications'
  | 'enableAI'
  | 'enablePayments'
  | 'enableMaps'
  | 'enableMockData'
  | 'enableAnalytics';

export const defaultFeatureFlags: Record<FeatureFlag, boolean> = {
  enableDifferentialPrivacy: true,
  enableAuditLogs: true,
  enableNotifications: false,
  enableAI: false,
  enablePayments: false,
  enableMaps: false,
  enableMockData: true,
  enableAnalytics: true,
};

// In a real application, this might fetch from a backend or LaunchDarkly
export const isFeatureEnabled = (flag: FeatureFlag): boolean => {
  return defaultFeatureFlags[flag];
};
