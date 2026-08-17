import React, { useEffect, useState } from 'react';
import { AuditService } from '../../../services/AuditService';

export const SecurityOverviewWidget: React.FC = () => {
  const [highRisk, setHighRisk] = useState(0);

  useEffect(() => {
    AuditService.getAuditLogs({ minRisk: 7.0 }).then(logs => setHighRisk(logs.length));
  }, []);

  return (
    <div className="p-4 bg-card border border-border rounded-xl shadow-sm h-full flex flex-col">
      <h3 className="font-semibold text-lg mb-4 text-primary">Security Posture</h3>
      <div className="flex-1 flex items-center justify-between">
        <div>
          <div className="text-3xl font-bold text-green-600">A+</div>
          <div className="text-xs text-muted-foreground uppercase mt-1">Platform Score</div>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-bold ${highRisk > 0 ? 'text-red-500' : 'text-green-500'}`}>{highRisk}</div>
          <div className="text-xs text-muted-foreground uppercase mt-1">Critical Alerts</div>
        </div>
      </div>
    </div>
  );
};
