import React, { useEffect, useState, useMemo } from 'react';
import { DataGrid } from '../../../components/ui/DataGrid';
import type { ColumnDef } from '../../../components/ui/DataGrid';
import { PatientService } from '../services';
import type { Patient } from '../mockData';
import { usePermission, ProtectedUI } from '../../../providers/PermissionProvider';
import { useNotification } from '../../../providers/NotificationProvider';
import { AuditService } from '../../../services/AuditService';
import { EventBus } from '../../../shared/EventBus';
import { ConfirmDialog } from '../../../components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';

export const PatientDirectoryPage: React.FC = () => {
  const [data, setData] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const { hasPermission } = usePermission();
  const { notify } = useNotification();

  // Search & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Patient>>({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await PatientService.getPatientList();
      setData(result.data);
    } catch (error) {
      notify({ type: 'error', title: 'Fetch Failed', message: 'Could not load patients.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers
  const handleAdd = () => {
    setSelectedPatient(null);
    setFormData({ 
      status: 'Active', 
      riskScore: 1.0,
      dob: new Date(new Date().setFullYear(1990)).toISOString()
    });
    setIsFormOpen(true);
  };

  const handleEdit = (pt: Patient) => {
    setSelectedPatient(pt);
    setFormData({ ...pt });
    setIsFormOpen(true);
  };

  const handleDeletePrompt = (pt: Patient) => {
    setSelectedPatient(pt);
    setIsDeleteOpen(true);
  };

  const savePatient = async () => {
    if (!formData.name || !formData.mrn) {
      notify({ type: 'error', title: 'Validation Error', message: 'Name and MRN are required.' });
      return;
    }
    setFormLoading(true);
    try {
      if (selectedPatient) {
        await PatientService.updatePatient(selectedPatient.id, formData);
        AuditService.logEvent('PATIENT_UPDATED', 'Patients', { id: selectedPatient.id }, 4.0);
        EventBus.publish('PATIENT_UPDATED', { id: selectedPatient.id });
        notify({ type: 'success', title: 'Updated', message: 'Patient updated successfully.' });
      } else {
        await PatientService.createPatient(formData as Omit<Patient, 'id'>);
        AuditService.logEvent('PATIENT_CREATED', 'Patients', { name: formData.name }, 6.0);
        EventBus.publish('PATIENT_CREATED', { name: formData.name });
        notify({ type: 'success', title: 'Admitted', message: 'Patient admitted successfully.' });
      }
      setIsFormOpen(false);
      fetchData();
    } catch (e) {
      notify({ type: 'error', title: 'Save Failed', message: 'An error occurred.' });
    } finally {
      setFormLoading(false);
    }
  };

  const deletePatient = async () => {
    if (!selectedPatient) return;
    setFormLoading(true);
    try {
      await PatientService.deletePatient(selectedPatient.id);
      AuditService.logEvent('PATIENT_DELETED', 'Patients', { id: selectedPatient.id }, 8.0);
      EventBus.publish('PATIENT_DELETED', { id: selectedPatient.id });
      notify({ type: 'success', title: 'Discharged/Deleted', message: 'Patient removed.' });
      setIsDeleteOpen(false);
      fetchData();
    } catch (e) {
      notify({ type: 'error', title: 'Delete Failed', message: 'An error occurred.' });
    } finally {
      setFormLoading(false);
    }
  };

  // Filter and Pagination Data
  const filteredData = useMemo(() => {
    let result = data;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.name.toLowerCase().includes(q) || 
        item.mrn.toLowerCase().includes(q) ||
        item.departmentId.toLowerCase().includes(q)
      );
    }
    return result;
  }, [data, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const columns = useMemo<ColumnDef<Patient>[]>(() => [
    { accessorKey: 'id', header: 'Patient ID', sortable: true },
    { accessorKey: 'mrn', header: 'MRN', sortable: true },
    { 
      accessorKey: 'name', 
      header: 'Patient Name', 
      sortable: true,
      cell: (item) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{item.name}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Sensitive
          </span>
        </div>
      )
    },
    { 
      accessorKey: 'dob', 
      header: 'DOB',
      sortable: true,
      cell: (item) => new Date(item.dob).toLocaleDateString()
    },
    { accessorKey: 'departmentId', header: 'Department' },
    { 
      accessorKey: 'riskScore', 
      header: 'Risk Score',
      sortable: true,
      cell: (item) => (
        <span className={`font-mono ${item.riskScore > 4 ? 'text-red-500 font-bold' : item.riskScore > 2 ? 'text-yellow-600 dark:text-yellow-500' : 'text-green-600 dark:text-green-500'}`}>
          {item.riskScore.toFixed(1)}
        </span>
      )
    },
    { 
      accessorKey: 'status', 
      header: 'Status',
      sortable: true,
      cell: (item) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          item.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
          item.status === 'Inactive' ? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' :
          item.status === 'Blocked' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
        }`}>
          {item.status}
        </span>
      )
    },
    { 
      accessorKey: 'actions', 
      header: 'Actions',
      cell: (item) => (
        <div className="flex gap-3 items-center">
          <ProtectedUI module="patients" action="write">
            <button className="text-primary text-sm font-medium hover:underline focus:outline-none" onClick={() => handleEdit(item)}>Edit</button>
          </ProtectedUI>
          <ProtectedUI module="patients" action="delete">
            <button className="text-red-600 dark:text-red-400 text-sm font-medium hover:underline focus:outline-none" onClick={() => handleDeletePrompt(item)}>Discharge</button>
          </ProtectedUI>
        </div>
      )
    }
  ], []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Patient Directory</h1>
          <p className="text-muted-foreground mt-1">Secure patient demographics and risk management.</p>
        </div>
        <ProtectedUI module="patients" action="write">
          <Button onClick={handleAdd} className="font-medium text-sm shadow-sm hover:shadow-md transition-all">
            Admit Patient
          </Button>
        </ProtectedUI>
      </div>

      <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden p-2">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground animate-pulse">Loading secure patient records...</div>
        ) : (
          <DataGrid 
            data={paginatedData}
            columns={columns}
            enableSearch={true}
            onSearch={(q) => { setSearchQuery(q); setCurrentPage(1); }}
            pagination={{
              currentPage,
              totalPages: totalPages || 1,
              onPageChange: setCurrentPage
            }}
          />
        )}
      </div>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedPatient ? 'Edit Patient Record' : 'Admit Patient'}</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">MRN <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.mrn || ''} 
                onChange={(e) => setFormData({...formData, mrn: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. MRN-5551"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Full Name <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.name || ''} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. Jane Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Department</label>
              <input 
                type="text" 
                value={formData.departmentId || ''} 
                onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. Cardiology"
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)} disabled={formLoading}>Cancel</Button>
            <Button onClick={savePatient} loading={formLoading}>Save Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog 
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Discharge Patient"
        description={`Are you sure you want to remove the record for ${selectedPatient?.name}? This action cannot be undone.`}
        variant="destructive"
        confirmLabel="Discharge"
        onConfirm={deletePatient}
        loading={formLoading}
      />
    </div>
  );
};
