import React, { useState, useEffect } from 'react';
import { PrivacyEngine } from '../../../services/PrivacyEngine';
import { PrivacyLevel } from '../../../shared/DataClassification';
import { ClassificationBadge } from '../../../components/ui/ClassificationBadge';
import { Button } from '../../../components/ui/button';
import { Beaker, Settings2, LineChart, FlaskConical, Play, RefreshCcw } from 'lucide-react';
import { AuditService } from '../../../services/AuditService';
import { useNotification } from '../../../providers/NotificationProvider';

export const PrivacyLabPage: React.FC = () => {
  const [epsilon, setEpsilon] = useState<number>(1.0);
  const [sensitivity, setSensitivity] = useState<number>(1.0);
  const [rawValue, setRawValue] = useState<number>(100);
  const [samples, setSamples] = useState<number[]>([]);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const { notify } = useNotification();

  const runSimulation = () => {
    setIsSimulating(true);
    // Artificially delay for UI polish (micro-interaction)
    setTimeout(() => {
      try {
        const newSamples = Array.from({ length: 50 }).map(() => {
          // Bypass the budget manager for the lab by calling the mechanism directly
          return PrivacyEngine.getActiveMechanism().applyNoise(rawValue, sensitivity, epsilon);
        });
        setSamples(newSamples);
        AuditService.logEvent('PRIVACY_LAB_SIMULATION', 'Privacy', { epsilon, sensitivity, rawValue }, 2.0);
      } catch (e) {
        setSamples([]);
        notify({ type: 'error', title: 'Simulation Failed', message: 'Failed to apply DP noise.' });
      } finally {
        setIsSimulating(false);
      }
    }, 400);
  };

  // Run initial simulation on mount
  useEffect(() => {
    runSimulation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mean = samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0;
  const error = Math.abs(mean - rawValue) / rawValue * 100;

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <FlaskConical className="w-7 h-7 text-primary" />
            Privacy Laboratory
          </h1>
          <p className="text-muted-foreground mt-1">Experiment with Differential Privacy parameters to visualize the math behind privacy and accuracy trade-offs.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm flex flex-col gap-6 hover:shadow-md transition-shadow">
          <h3 className="font-semibold text-lg border-b border-border pb-3 flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-muted-foreground" />
            DP Parameters
          </h3>
          
          <div className="space-y-5">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-semibold text-foreground">Epsilon (ε)</label>
                <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded text-foreground font-semibold">{epsilon.toFixed(2)}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3 font-medium">Lower values = more privacy, exponentially more noise.</p>
              <input 
                type="range" min="0.01" max="10" step="0.1" 
                value={epsilon} onChange={(e) => setEpsilon(parseFloat(e.target.value))}
                className="w-full accent-primary h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-semibold text-foreground">Sensitivity (Δf)</label>
                <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded text-foreground font-semibold">{sensitivity.toFixed(1)}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3 font-medium">Maximum mathematically possible change one individual can have.</p>
              <input 
                type="range" min="0.1" max="10" step="0.1" 
                value={sensitivity} onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                className="w-full accent-primary h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-semibold text-foreground">Raw Target Value</label>
                <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded text-foreground font-semibold">{rawValue}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3 font-medium">The true secret value being queried.</p>
              <input 
                type="range" min="10" max="1000" step="10" 
                value={rawValue} onChange={(e) => setRawValue(parseInt(e.target.value))}
                className="w-full accent-primary h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <Button onClick={runSimulation} disabled={isSimulating} className="w-full gap-2 mt-4">
              {isSimulating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {isSimulating ? 'Computing Noise...' : 'Re-run Simulation'}
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
          <div className="px-6 py-4 border-b border-border bg-muted/30 flex justify-between items-center">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <LineChart className="w-5 h-5 text-emerald-600" />
              Simulation Results
            </h3>
            <ClassificationBadge level={PrivacyLevel.DP_PROTECTED} />
          </div>
          
          <div className={`p-6 grid grid-cols-1 md:grid-cols-2 gap-4 transition-opacity duration-300 ${isSimulating ? 'opacity-50' : 'opacity-100'}`}>
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 p-5 rounded-xl shadow-inner">
              <div className="text-xs font-bold text-red-800 dark:text-red-400 uppercase tracking-wider mb-2">Raw Value (Secret)</div>
              <div className="text-4xl font-mono font-bold text-red-600 dark:text-red-400">{rawValue}</div>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 p-5 rounded-xl shadow-inner">
              <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider mb-2">Protected Output (Mean)</div>
              <div className="text-4xl font-mono font-bold text-emerald-600 dark:text-emerald-400">{mean.toFixed(1)}</div>
            </div>
            
            <div className="col-span-1 md:col-span-2 mt-6">
              <h4 className="text-sm font-semibold mb-3 text-foreground flex items-center justify-between">
                <span>Monte Carlo Distribution (n=50)</span>
                <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded text-muted-foreground font-normal">Laplace Mechanism</span>
              </h4>
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {samples.map((s, i) => (
                  <div key={i} className="text-xs font-mono bg-muted/60 border border-border/50 px-2 py-1 rounded text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-default">
                    {s.toFixed(1)}
                  </div>
                ))}
                {samples.length === 0 && !isSimulating && (
                  <div className="text-sm text-muted-foreground italic p-4 w-full text-center border border-dashed rounded">No samples generated.</div>
                )}
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 mt-6 bg-muted/40 border border-border p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="text-sm font-bold text-foreground">Accuracy vs. Privacy Trade-off</div>
                <div className="text-xs text-muted-foreground mt-1 font-medium">Mathematically expected distortion based on current Epsilon parameters.</div>
              </div>
              <div className={`text-2xl font-black tracking-tight bg-background px-4 py-2 rounded-lg border shadow-sm ${error > 20 ? 'text-red-600 border-red-200 dark:border-red-900/50' : error > 5 ? 'text-yellow-600 border-yellow-200 dark:border-yellow-900/50' : 'text-emerald-600 border-emerald-200 dark:border-emerald-900/50'}`}>
                ± {error.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Educational Overlay */}
      <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 p-8 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="bg-indigo-100 dark:bg-indigo-900/50 p-4 rounded-full">
            <Beaker className="w-8 h-8 text-indigo-700 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-indigo-900 dark:text-indigo-300 tracking-tight">How to interpret the Privacy Laboratory</h3>
            <p className="text-indigo-800 dark:text-indigo-200/80 mt-3 text-sm leading-relaxed font-medium max-w-4xl">
              <strong className="text-indigo-950 dark:text-indigo-100">1. Adjust Epsilon (ε):</strong> Lowering epsilon dramatically increases the mathematical spread (variance) of the protected output samples. A lower epsilon provides astronomically stronger privacy guarantees, but degrades the accuracy of the query result.<br/><br/>
              <strong className="text-indigo-950 dark:text-indigo-100">2. Adjust Sensitivity (Δf):</strong> Sensitivity defines the maximum impact a single individual can have on a query result. A standard count query has a sensitivity of 1 (a person is either in the set or not). An average salary query has a massive sensitivity. Higher sensitivity requires exponentially more noise to protect outliers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
