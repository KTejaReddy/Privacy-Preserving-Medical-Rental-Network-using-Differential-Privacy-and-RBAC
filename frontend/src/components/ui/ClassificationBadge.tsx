import React from 'react';
import { PrivacyLevel, PrivacyLevelColors } from '../../shared/DataClassification';

export const ClassificationBadge: React.FC<{ level: PrivacyLevel }> = ({ level }) => {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border uppercase tracking-wider ${PrivacyLevelColors[level]}`}>
      {level === PrivacyLevel.ENCRYPTED && <span className="mr-1">🔒</span>}
      {level === PrivacyLevel.DP_PROTECTED && <span className="mr-1">🛡️</span>}
      {level}
    </span>
  );
};
