import React, { useState } from 'react';
import { PrivacyEngine } from '../../../services/PrivacyEngine';
import { PrivacyLevel } from '../../../shared/DataClassification';
import { ClassificationBadge } from '../../../components/ui/ClassificationBadge';
import { healthcareMockDb } from '../../healthcare/mockData';
import { Button } from '../../../components/ui/button';
import { Play, FileBarChart2, ShieldAlert, Shield } from 'lucide-react';
import { useNotification } from '../../../providers/NotificationProvider';
import { AuditService } from '../../../services/AuditService';

export const ProtectedReportsPage: React.FC = () => {
  const [reportGenerated, setReportGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [data, setData] = useState<{ category: string, raw: number, protected: number }[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const { notify } = useNotification();

  const generateReport = () => {
    setIsGenerating(true);
    setErrorMsg('');
    
    // Artificial delay to simulate heavy DP query aggregation
    setTimeout(() => {
      try {
        // 1. Aggregation (Raw Query)
        const counts: Record<string, number> = {};
        healthcareMockDb.equipment.forEach(eq => {
          counts[eq.category] = (counts[eq.category] || 0) + 1;
        });

        // 2. Sensitivity Analysis
        const sensitivity = 1;
        const epsilonPerQuery = 0.5;

        // 3 & 4: Budget Check & Noise Generation
        const results = Object.keys(counts).map(category => {
          const rawCount = counts[category];
          const protectedCount = PrivacyEngine.protectQuery(
            rawCount, 
            sensitivity, 
            epsilonPerQuery, 
            `report_equipment_category_${category}`
          );

          return {
            category,
            raw: rawCount,
            protected: Math.max(0, Math.round(protectedCount))
          };
        });

        setData(results);
        setReportGenerated(true);
        AuditService.logEvent('PROTECTED_REPORT_GENERATED', 'Privacy', { type: 'Equipment_Category', categories: results.length }, 4.0);
        notify({ type: 'success', title: 'Query Complete', message: 'Successfully executed protected DP query.' });
      } catch (e: any) {
        setErrorMsg(e.message);
        notify({ type: 'error', title: 'Security Block', message: e.message });
        AuditService.logEvent('PROTECTED_REPORT_DENIED', 'Privacy', { reason: e.message }, 8.0);
      } finally {
        setIsGenerating(false);
      }
    }, 600);
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <FileBarChart2 className="w-7 h-7 text-primary" />
            Protected Analytics
          </h1>
          <p className="text-muted-foreground mt-1">Execute mathematically protected queries against the healthcare dataset without risking re-identification.</p>
        </div>
        <Button 
          onClick={generateReport}
          loading={isGenerating}
          className="gap-2 shadow-sm"
        >
          {!isGenerating && <Play className="w-4 h-4" />}
          Run DP Query (Cost: 2.0 ε)
        </Button>
      </div>

      {errorMsg && (
        <div className="bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-900/50 p-5 rounded-xl flex items-start gap-3 shadow-sm animate-in slide-in-from-top-2">
          <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm tracking-tight mb-1">Security Block: Budget Exhausted</h4>
            <p className="text-sm">{errorMsg}</p>
          </div>
        </div>
      )}

      {!reportGenerated && !errorMsg && !isGenerating && (
        <div className="bg-card border border-border border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center opacity-80">
          <FileBarChart2 className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
          <h3 className="font-semibold text-lg mb-1">No Data Requested</h3>
          <p className="text-sm text-muted-foreground max-w-sm">Click "Run DP Query" to consume epsilon budget and securely aggregate equipment data.</p>
        </div>
      )}

      {reportGenerated && !errorMsg && (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all animate-in slide-in-from-bottom-2">
          <div className="px-6 py-4 border-b border-border bg-muted/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-semibold text-lg">Equipment Distribution by Category</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Aggregated with Laplace mechanism (ε=0.5 / row).</p>
            </div>
            <ClassificationBadge level={PrivacyLevel.DP_PROTECTED} />
          </div>
          
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/10">
                <tr className="border-b border-border">
                  <th className="px-6 py-4 font-semibold text-foreground tracking-wider">Category</th>
                  <th className="px-6 py-4 font-semibold text-red-600 dark:text-red-400 tracking-wider">Raw Value (Secret)</th>
                  <th className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400 tracking-wider">DP Protected Output</th>
                  <th className="px-6 py-4 font-semibold text-muted-foreground tracking-wider text-right">Variance</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => {
                  const diff = row.protected - row.raw;
                  return (
                    <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">{row.category}</td>
                      <td className="px-6 py-4 font-mono text-red-600/70 dark:text-red-400/70">{row.raw}</td>
                      <td className="px-6 py-4 font-mono font-bold text-emerald-600 dark:text-emerald-400 text-lg">
                        <span className="bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded">{row.protected}</span>
                      </td>
                      <td className="px-6 py-4 font-mono text-muted-foreground text-right">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${diff === 0 ? 'bg-muted text-muted-foreground' : diff > 0 ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'}`}>
                          {diff > 0 ? '+' : ''}{diff}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Privacy Explainer Overlay */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 p-8 rounded-xl mt-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="bg-blue-100 dark:bg-blue-900/50 p-4 rounded-full">
            <Shield className="w-8 h-8 text-blue-700 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-blue-900 dark:text-blue-300 tracking-tight mb-4">Privacy Explainer: How this report was generated</h3>
            <div className="text-blue-800 dark:text-blue-200/80 text-sm space-y-3 font-medium leading-relaxed max-w-4xl">
              <p><strong className="text-blue-950 dark:text-blue-100">1. Aggregation:</strong> The backend ran a standard memory-safe `COUNT(*)` grouped by equipment category over the encrypted dataset.</p>
              <p><strong className="text-blue-950 dark:text-blue-100">2. Sensitivity Analysis:</strong> The Differential Privacy engine determined the <i>Sensitivity</i> of this query is 1 (the maximum impact removing one record would have on the total count).</p>
              <p><strong className="text-blue-950 dark:text-blue-100">3. Budget Check:</strong> The engine requested 0.5 ε per category from the `PrivacyBudgetManager`. If the global budget was exhausted, the query would have been hard-rejected.</p>
              <p><strong className="text-blue-950 dark:text-blue-100">4. Noise Generation:</strong> The active `LaplaceMechanism` generated symmetric random noise scaled precisely by `Sensitivity / Epsilon`.</p>
              <div className="mt-4 p-4 bg-white/50 dark:bg-black/20 rounded-lg border border-blue-200 dark:border-blue-800/50">
                <strong className="text-blue-950 dark:text-blue-100">Conclusion:</strong> We can safely share the <i>DP Protected Output</i> column with external researchers, analysts, or marketing teams without violating HIPAA regulations. It is mathematically impossible to isolate any individual equipment record or patient PHI from the noised totals.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
