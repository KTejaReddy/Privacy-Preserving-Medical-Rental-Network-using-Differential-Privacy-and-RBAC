import { apiClient, createService } from '../../services/apiClient';
import { healthcareMockDb } from './mockData';
import type { Equipment, Patient, Rental } from './mockData';

// Equipment Service
class MockEquipmentService {
  async getEquipmentList(): Promise<{ data: Equipment[]; meta: { total: number } }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { data: healthcareMockDb.equipment, meta: { total: healthcareMockDb.equipment.length } };
  }

  async getEquipmentById(id: string): Promise<{ data: Equipment }> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const eq = healthcareMockDb.equipment.find(e => e.id === id);
    if (!eq) throw new Error('Equipment not found');
    return { data: eq };
  }

  async createEquipment(payload: Omit<Equipment, 'id'>): Promise<{ data: Equipment }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const newEq = { ...payload, id: `EQ-${Math.random().toString(36).substr(2, 6).toUpperCase()}` };
    healthcareMockDb.equipment.push(newEq);
    return { data: newEq };
  }

  async updateEquipment(id: string, payload: Partial<Equipment>): Promise<{ data: Equipment }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = healthcareMockDb.equipment.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Equipment not found');
    const updated = { ...healthcareMockDb.equipment[index], ...payload };
    healthcareMockDb.equipment[index] = updated;
    return { data: updated };
  }

  async deleteEquipment(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = healthcareMockDb.equipment.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Equipment not found');
    healthcareMockDb.equipment.splice(index, 1);
  }
}

class RealEquipmentService {
  async getEquipmentList(): Promise<{ data: Equipment[]; meta: { total: number } }> {
    const response = await apiClient.get('/equipment');
    return response.data;
  }

  async getEquipmentById(id: string): Promise<{ data: Equipment }> {
    const response = await apiClient.get(`/equipment/${id}`);
    return response.data;
  }

  async createEquipment(payload: Omit<Equipment, 'id'>): Promise<{ data: Equipment }> {
    const response = await apiClient.post('/equipment', payload);
    return response.data;
  }

  async updateEquipment(id: string, payload: Partial<Equipment>): Promise<{ data: Equipment }> {
    const response = await apiClient.patch(`/equipment/${id}`, payload);
    return response.data;
  }

  async deleteEquipment(id: string): Promise<void> {
    await apiClient.delete(`/equipment/${id}`);
  }
}

export const EquipmentService = createService(new MockEquipmentService(), new RealEquipmentService());

// Patient Service
class MockPatientService {
  async getPatientList(): Promise<{ data: Patient[]; meta: { total: number } }> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return { data: healthcareMockDb.patients, meta: { total: healthcareMockDb.patients.length } };
  }

  async createPatient(payload: Omit<Patient, 'id'>): Promise<{ data: Patient }> {
    await new Promise(resolve => setTimeout(resolve, 400));
    const newPt = { ...payload, id: `PT-${Math.random().toString(36).substr(2, 6).toUpperCase()}` };
    healthcareMockDb.patients.push(newPt);
    return { data: newPt };
  }

  async updatePatient(id: string, payload: Partial<Patient>): Promise<{ data: Patient }> {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = healthcareMockDb.patients.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Patient not found');
    const updated = { ...healthcareMockDb.patients[index], ...payload };
    healthcareMockDb.patients[index] = updated;
    return { data: updated };
  }

  async deletePatient(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = healthcareMockDb.patients.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Patient not found');
    healthcareMockDb.patients.splice(index, 1);
  }
}

class RealPatientService {
  async getPatientList(): Promise<{ data: Patient[]; meta: { total: number } }> {
    const response = await apiClient.get('/patients');
    return response.data;
  }

  async createPatient(payload: Omit<Patient, 'id'>): Promise<{ data: Patient }> {
    const response = await apiClient.post('/patients', payload);
    return response.data;
  }

  async updatePatient(id: string, payload: Partial<Patient>): Promise<{ data: Patient }> {
    const response = await apiClient.patch(`/patients/${id}`, payload);
    return response.data;
  }

  async deletePatient(id: string): Promise<void> {
    await apiClient.delete(`/patients/${id}`);
  }
}

export const PatientService = createService(new MockPatientService(), new RealPatientService());

class MockRentalService {
  async getRentalList(): Promise<{ data: Rental[]; meta: { total: number } }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { data: healthcareMockDb.rentals, meta: { total: healthcareMockDb.rentals.length } };
  }

  async createRental(payload: Omit<Rental, 'id'>): Promise<{ data: Rental }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const newRn = { ...payload, id: `RN-${Math.random().toString(36).substr(2, 6).toUpperCase()}` };
    healthcareMockDb.rentals.push(newRn);
    return { data: newRn };
  }

  async updateRental(id: string, payload: Partial<Rental>): Promise<{ data: Rental }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = healthcareMockDb.rentals.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Rental not found');
    const updated = { ...healthcareMockDb.rentals[index], ...payload };
    healthcareMockDb.rentals[index] = updated;
    return { data: updated };
  }

  async deleteRental(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = healthcareMockDb.rentals.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Rental not found');
    healthcareMockDb.rentals.splice(index, 1);
  }
}

class RealRentalService {
  async getRentalList(): Promise<{ data: Rental[]; meta: { total: number } }> {
    const response = await apiClient.get('/rentals');
    return response.data;
  }

  async createRental(payload: Omit<Rental, 'id'>): Promise<{ data: Rental }> {
    const response = await apiClient.post('/rentals', payload);
    return response.data;
  }

  async updateRental(id: string, payload: Partial<Rental>): Promise<{ data: Rental }> {
    const response = await apiClient.patch(`/rentals/${id}`, payload);
    return response.data;
  }

  async deleteRental(id: string): Promise<void> {
    await apiClient.delete(`/rentals/${id}`);
  }
}

export const RentalService = createService(new MockRentalService(), new RealRentalService());
