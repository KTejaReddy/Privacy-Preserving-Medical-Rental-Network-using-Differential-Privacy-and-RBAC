import { faker } from '@faker-js/faker';
import { EventBus } from '../../shared/EventBus';

// Use a seed for deterministic data generation during demos
faker.seed(12345);

export interface Equipment {
  id: string;
  serialNumber: string;
  name: string;
  category: string;
  manufacturer: string;
  model: string;
  status: 'Available' | 'Reserved' | 'Rented' | 'In Maintenance' | 'Damaged' | 'Retired';
  condition: 'New' | 'Good' | 'Fair' | 'Poor';
  warehouseId: string;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

export interface Patient {
  id: string;
  name: string;
  mrn: string; // Medical Record Number
  dob: string;
  status: 'Active' | 'Inactive' | 'Archived' | 'Blocked';
  riskScore: number;
  departmentId: string;
  hospitalId: string;
}

export interface Rental {
  id: string;
  equipmentId: string;
  patientId: string;
  startDate: string;
  endDate: string;
  status: 'Draft' | 'Reserved' | 'Approved' | 'Delivered' | 'Active' | 'Extension Requested' | 'Extended' | 'Return Scheduled' | 'Returned' | 'Completed' | 'Cancelled';
  prescribingDoctor: string;
}

export const generateMockEquipment = (count: number): Equipment[] => {
  const models = [
    { cat: 'Respiratory', mfg: 'MedTronic', name: 'Puritan Bennett 980', model: 'PB-980' },
    { cat: 'Respiratory', mfg: 'ResMed', name: 'Astral 150 Ventilator', model: 'A-150' },
    { cat: 'Monitoring', mfg: 'Philips Healthcare', name: 'IntelliVue MX450', model: 'MX450' },
    { cat: 'Infusion', mfg: 'B. Braun', name: 'Infusomat Space Pump', model: 'ISP-200' },
    { cat: 'Mobility', mfg: 'Invacare', name: 'Action 3NG Wheelchair', model: 'A3NG' },
    { cat: 'Imaging', mfg: 'GE Medical', name: 'Vivid iq Ultrasound', model: 'VIQ-2' }
  ];
  
  return Array.from({ length: count }).map((_, i) => {
    const eq = faker.helpers.arrayElement(models);
    return {
      id: `EQ-${10000 + i}`,
      serialNumber: `SN-${faker.string.alphanumeric({ length: 8, casing: 'upper' })}`,
      name: eq.name,
      category: eq.cat,
      manufacturer: eq.mfg,
      model: eq.model,
      status: faker.helpers.arrayElement(['Available', 'Available', 'Available', 'Rented', 'Rented', 'In Maintenance']),
      condition: faker.helpers.arrayElement(['New', 'Good', 'Good', 'Fair']),
      warehouseId: `WH-${faker.helpers.arrayElement(['Central Hub', 'North Annex', 'East Wing'])}`,
      lastMaintenanceDate: faker.date.past({ years: 1 }).toISOString(),
      nextMaintenanceDate: faker.date.future({ years: 1 }).toISOString(),
    };
  });
};

export const generateMockPatients = (count: number): Patient[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `PT-${50000 + i}`,
    name: faker.person.fullName(),
    mrn: `MRN-${faker.string.numeric(7)}`,
    dob: faker.date.birthdate({ min: 18, max: 90, mode: 'age' }).toISOString(),
    status: faker.helpers.arrayElement(['Active', 'Active', 'Inactive']),
    riskScore: faker.number.float({ min: 0.1, max: 5.0, fractionDigits: 1 }),
    departmentId: faker.helpers.arrayElement(['Cardiology', 'ICU', 'Neurology', 'Oncology', 'Pediatrics']),
    hospitalId: faker.helpers.arrayElement(['Mount Sinai', 'Mayo Clinic', 'Cleveland Clinic', 'Johns Hopkins'])
  }));
};

export const generateMockRentals = (count: number, equipment: Equipment[], patients: Patient[]): Rental[] => {
  return Array.from({ length: count }).map((_, i) => {
    const eq = faker.helpers.arrayElement(equipment);
    const pt = faker.helpers.arrayElement(patients);
    const start = faker.date.recent({ days: 30 });
    const end = faker.date.future({ years: 1, refDate: start });
    
    return {
      id: `RNT-${90000 + i}`,
      equipmentId: eq.id,
      patientId: pt.id,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      status: faker.helpers.arrayElement(['Active', 'Active', 'Reserved', 'Completed']),
      prescribingDoctor: `Dr. ${faker.person.lastName()}`
    };
  });
};

// Singleton Mock Database
class MockDatabase {
  equipment: Equipment[];
  patients: Patient[];
  rentals: Rental[];

  constructor() {
    this.equipment = generateMockEquipment(80);
    this.patients = generateMockPatients(250);
    this.rentals = generateMockRentals(60, this.equipment, this.patients);
    
    // Listen for Trainer Mode scenarios
    EventBus.subscribe('SIMULATION_PANDEMIC_SURGE', () => {
      // Rapidly convert available equipment to Rented to simulate a surge
      this.equipment.forEach(eq => {
        if (eq.category === 'Respiratory' && eq.status === 'Available') {
          eq.status = 'Rented';
        }
      });
      // Force UI update (in real app, this would use websockets, here we rely on React re-renders)
    });
  }
}

export const healthcareMockDb = new MockDatabase();
