import { useMemo } from 'react';
import { mockEquipment, mockRentals, mockMaintenance, mockAuditLogs, mockPayments, mockPatients, mockHospitals } from '../mock/data';

export function useMockData() {
  return useMemo(() => ({
    equipment: mockEquipment,
    rentals: mockRentals,
    maintenance: mockMaintenance,
    auditLogs: mockAuditLogs,
    payments: mockPayments,
    patients: mockPatients,
    hospitals: mockHospitals,
  }), []);
}
