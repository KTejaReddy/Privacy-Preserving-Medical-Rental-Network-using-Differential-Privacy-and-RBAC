export enum PrivacyLevel {
  PUBLIC = 'Public',
  INTERNAL = 'Internal',
  CONFIDENTIAL = 'Confidential',
  SENSITIVE_MEDICAL = 'Sensitive Medical',
  ENCRYPTED = 'Encrypted',
  DP_PROTECTED = 'Differential Privacy Protected'
}

export const PrivacyLevelColors: Record<PrivacyLevel, string> = {
  [PrivacyLevel.PUBLIC]: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700',
  [PrivacyLevel.INTERNAL]: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-900',
  [PrivacyLevel.CONFIDENTIAL]: 'bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-900',
  [PrivacyLevel.SENSITIVE_MEDICAL]: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-900',
  [PrivacyLevel.ENCRYPTED]: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-900',
  [PrivacyLevel.DP_PROTECTED]: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-900'
};
