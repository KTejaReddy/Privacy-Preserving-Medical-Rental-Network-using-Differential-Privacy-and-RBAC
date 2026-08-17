import React, { useEffect, useState, useMemo } from 'react';
import { DataGrid } from '../../../components/ui/DataGrid';
import type { ColumnDef } from '../../../components/ui/DataGrid';
import { RentalService } from '../services';
import type { Rental } from '../mockData';
import { usePermission, ProtectedUI } from '../../../providers/PermissionProvider';
import { useNotification } from '../../../providers/NotificationProvider';
import { AuditService } from '../../../services/AuditService';
import { EventBus } from '../../../shared/EventBus';
import { ConfirmDialog } from '../../../components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { RentalExtensionDialog } from '../components/RentalExtensionDialog';

export const ActiveRentalsPage: React.FC = () => {
  const [data, setData] = useState<Rental[]>([]);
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
  const [extendingRental, setExtendingRental] = useState<Rental | null>(null);
  const [selectedRental, setSelectedRental] = useState<Rental | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Rental>>({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await RentalService.getRentalList();
      setData(result.data);
    } catch (error) {
      notify({ type: 'error', title: 'Fetch Failed', message: 'Could not load rentals.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers
  const handleAdd = () => {
    setSelectedRental(null);
    setFormData({ 
      status: 'Reserved', 
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    });
    setIsFormOpen(true);
  };

  const handleEdit = (rn: Rental) => {
    setSelectedRental(rn);
    setFormData({ ...rn });
    setIsFormOpen(true);
  };

  const handleDeletePrompt = (rn: Rental) => {
    setSelectedRental(rn);
    setIsDeleteOpen(true);
  };

  const saveRental = async () => {
    if (!formData.patientId || !formData.equipmentId) {
      notify({ type: 'error', title: 'Validation Error', message: 'Patient ID and Equipment ID are required.' });
      return;
    }
    setFormLoading(true);
    try {
      if (selectedRental) {
        await RentalService.updateRental(selectedRental.id, formData);
        AuditService.logEvent('RENTAL_UPDATED', 'Rentals', { id: selectedRental.id }, 3.0);
        EventBus.publish('RENTAL_UPDATED', { id: selectedRental.id });
        notify({ type: 'success', title: 'Updated', message: 'Rental updated successfully.' });
      } else {
        await RentalService.createRental(formData as Omit<Rental, 'id'>);
        AuditService.logEvent('RENTAL_CREATED', 'Rentals', { patientId: formData.patientId }, 5.0);
        EventBus.publish('RENTAL_CREATED', { patientId: formData.patientId });
        notify({ type: 'success', title: 'Created', message: 'Rental created successfully.' });
      }
      setIsFormOpen(false);
      fetchData();
    } catch (e) {
      notify({ type: 'error', title: 'Save Failed', message: 'An error occurred.' });
    } finally {
      setFormLoading(false);
    }
  };

  const deleteRental = async () => {
    if (!selectedRental) return;
    setFormLoading(true);
    try {
      await RentalService.deleteRental(selectedRental.id);
      AuditService.logEvent('RENTAL_DELETED', 'Rentals', { id: selectedRental.id }, 7.0);
      EventBus.publish('RENTAL_DELETED', { id: selectedRental.id });
      notify({ type: 'success', title: 'Deleted', message: 'Rental deleted.' });
      setIsDeleteOpen(false);
      fetchData();
    } catch (e) {
      notify({ type: 'error', title: 'Delete Failed', message: 'An error occurred.' });
    } finally {
      setFormLoading(false);
    }
  };
  
  const handleApprove = async (rn: Rental) => {
    try {
      await RentalService.updateRental(rn.id, { status: 'Active' });
      AuditService.logEvent('RENTAL_APPROVED', 'Rentals', { id: rn.id }, 4.0);
      EventBus.publish('RENTAL_APPROVED', { id: rn.id });
      notify({ type: 'success', title: 'Approved', message: `Rental ${rn.id} approved successfully.` });
      fetchData();
    } catch (e) {
      notify({ type: 'error', title: 'Action Failed', message: 'Could not approve rental.' });
    }
  };

  // Filter and Pagination Data
  const filteredData = useMemo(() => {
    let result = data;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.id.toLowerCase().includes(q) || 
        item.patientId.toLowerCase().includes(q) ||
        item.equipmentId.toLowerCase().includes(q)
      );
    }
    return result;
  }, [data, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const columns = useMemo<ColumnDef<Rental>[]>(() => [
    { accessorKey: 'id', header: 'Rental ID', sortable: true },
    { accessorKey: 'patientId', header: 'Patient ID' },
    { accessorKey: 'equipmentId', header: 'Equipment ID' },
    { 
      accessorKey: 'startDate', 
      header: 'Start Date',
      sortable: true,
      cell: (item) => new Date(item.startDate).toLocaleDateString()
    },
    { 
      accessorKey: 'endDate', 
      header: 'End Date',
      sortable: true,
      cell: (item) => new Date(item.endDate).toLocaleDateString()
    },
    { accessorKey: 'prescribingDoctor', header: 'Doctor' },
    { 
      accessorKey: 'status', 
      header: 'Status',
      sortable: true,
      cell: (item) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          item.status === 'Active' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
          item.status === 'Completed' ? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' :
          item.status === 'Reserved' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
          item.status.includes('Extension') ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' :
          'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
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
          <ProtectedUI module="rentals" action="write">
            <button className="text-primary text-sm hover:underline" onClick={() => handleEdit(item)}>Edit</button>
          </ProtectedUI>
          {item.status === 'Active' && (
            <ProtectedUI module="rentals" action="write">
              <button onClick={() => setExtendingRental(item)} className="text-purple-600 dark:text-purple-400 text-sm hover:underline">Extend</button>
            </ProtectedUI>
          )}
          {item.status === 'Reserved' && (
            <ProtectedUI module="rentals" action="approve">
              <button onClick={() => handleApprove(item)} className="text-green-600 dark:text-green-400 text-sm hover:underline">Approve</button>
            </ProtectedUI>
          )}
          <ProtectedUI module="rentals" action="delete">
             <button className="text-red-600 dark:text-red-400 text-sm hover:underline" onClick={() => handleDeletePrompt(item)}>Delete</button>
          </ProtectedUI>
        </div>
      )
    }
  ], []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Active Rentals</h1>
          <p className="text-muted-foreground mt-1">Manage active equipment deployments, reservations, and returns.</p>
        </div>
        <ProtectedUI module="rentals" action="write">
          <Button onClick={handleAdd} className="font-medium text-sm shadow-sm hover:shadow-md transition-all">
            New Rental
          </Button>
        </ProtectedUI>
      </div>

      <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden p-2">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground animate-pulse">Loading active rentals...</div>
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
      
      {/* Extension Dialog */}
      {extendingRental && (
        <RentalExtensionDialog 
          rentalId={extendingRental.id}
          currentEndDate={extendingRental.endDate}
          onClose={() => {
            setExtendingRental(null);
            fetchData();
          }}
        />
      )}

      {/* Rental Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedRental ? 'Edit Rental' : 'New Rental'}</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Patient ID <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.patientId || ''} 
                onChange={(e) => setFormData({...formData, patientId: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. PT-001"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Equipment ID <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.equipmentId || ''} 
                onChange={(e) => setFormData({...formData, equipmentId: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. EQ-123"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Prescribing Doctor</label>
              <input 
                type="text" 
                value={formData.prescribingDoctor || ''} 
                onChange={(e) => setFormData({...formData, prescribingDoctor: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. Dr. Smith"
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)} disabled={formLoading}>Cancel</Button>
            <Button onClick={saveRental} loading={formLoading}>Save Rental</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog 
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Rental"
        description={`Are you sure you want to delete rental ${selectedRental?.id}? This action cannot be undone.`}
        variant="destructive"
        confirmLabel="Delete"
        onConfirm={deleteRental}
        loading={formLoading}
      />
    </div>
  );
};
