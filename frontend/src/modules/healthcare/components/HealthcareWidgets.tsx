import React, { useEffect, useState } from 'react';
import { EquipmentService, RentalService, PatientService } from '../services';

export const HealthcareOverviewWidget: React.FC = () => {
  const [counts, setCounts] = useState({ equipment: 0, rentals: 0, patients: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [eq, rn, pt] = await Promise.all([
          EquipmentService.getEquipmentList(),
          RentalService.getRentalList(),
          PatientService.getPatientList()
        ]);
        setCounts({
          equipment: eq.meta.total,
          rentals: rn.meta.total,
          patients: pt.meta.total
        });
      } catch (err) {
        console.error('Failed to load healthcare stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="p-4 bg-card border border-border rounded-xl shadow-sm h-full flex flex-col">
      <h3 className="font-semibold text-lg mb-4 text-primary">Healthcare Operations</h3>
      
      {loading ? (
        <div className="flex-1 flex items-center justify-center text-muted-foreground animate-pulse text-sm">
          Loading metrics...
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 flex-1">
          <div className="bg-muted/50 p-4 rounded-lg flex flex-col justify-center border border-border/50 hover:bg-muted transition-colors">
            <div className="text-3xl font-bold">{counts.equipment}</div>
            <div className="text-xs font-medium text-muted-foreground mt-1 uppercase tracking-wider">Total Equipment</div>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg flex flex-col justify-center border border-border/50 hover:bg-muted transition-colors">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{counts.rentals}</div>
            <div className="text-xs font-medium text-muted-foreground mt-1 uppercase tracking-wider">Active Rentals</div>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg flex flex-col justify-center border border-border/50 hover:bg-muted transition-colors col-span-2">
            <div className="flex justify-between items-end">
              <div>
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">{counts.patients}</div>
                <div className="text-xs font-medium text-muted-foreground mt-1 uppercase tracking-wider">Registered Patients</div>
              </div>
              <div className="text-xs text-muted-foreground">
                ↑ 12% from last month
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
