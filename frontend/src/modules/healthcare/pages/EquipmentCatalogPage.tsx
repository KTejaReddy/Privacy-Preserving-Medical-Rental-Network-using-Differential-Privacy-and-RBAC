import React, { useEffect, useState, useMemo } from 'react';
import { DataGrid } from '../../../components/ui/DataGrid';
import type { ColumnDef } from '../../../components/ui/DataGrid';
import { EquipmentService } from '../services';
import type { Equipment } from '../mockData';
import { usePermission, ProtectedUI } from '../../../providers/PermissionProvider';
import { useNotification } from '../../../providers/NotificationProvider';
import { AuditService } from '../../../services/AuditService';
import { EventBus } from '../../../shared/EventBus';
import { ConfirmDialog } from '../../../components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';

export const EquipmentCatalogPage: React.FC = () => {
  const [data, setData] = useState<Equipment[]>([]);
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
  const [selectedEq, setSelectedEq] = useState<Equipment | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Equipment>>({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await EquipmentService.getEquipmentList();
      setData(result.data);
    } catch (error) {
      notify({ type: 'error', title: 'Fetch Failed', message: 'Could not load equipment.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers
  const handleAdd = () => {
    setSelectedEq(null);
    setFormData({ status: 'Available', condition: 'New' });
    setIsFormOpen(true);
  };

  const handleEdit = (eq: Equipment) => {
    setSelectedEq(eq);
    setFormData({ ...eq });
    setIsFormOpen(true);
  };

  const handleDeletePrompt = (eq: Equipment) => {
    setSelectedEq(eq);
    setIsDeleteOpen(true);
  };

  const saveEquipment = async () => {
    if (!formData.name || !formData.serialNumber) {
      notify({ type: 'error', title: 'Validation Error', message: 'Name and Serial Number are required.' });
      return;
    }
    setFormLoading(true);
    try {
      if (selectedEq) {
        await EquipmentService.updateEquipment(selectedEq.id, formData);
        AuditService.logEvent('EQUIPMENT_UPDATED', 'Equipment', { id: selectedEq.id }, 3.0);
        EventBus.publish('EQUIPMENT_UPDATED', { id: selectedEq.id });
        notify({ type: 'success', title: 'Updated', message: 'Equipment updated successfully.' });
      } else {
        await EquipmentService.createEquipment(formData as Omit<Equipment, 'id'>);
        AuditService.logEvent('EQUIPMENT_CREATED', 'Equipment', { name: formData.name }, 5.0);
        EventBus.publish('EQUIPMENT_CREATED', { name: formData.name });
        notify({ type: 'success', title: 'Created', message: 'Equipment created successfully.' });
      }
      setIsFormOpen(false);
      fetchData();
    } catch (e) {
      notify({ type: 'error', title: 'Save Failed', message: 'An error occurred.' });
    } finally {
      setFormLoading(false);
    }
  };

  const deleteEquipment = async () => {
    if (!selectedEq) return;
    setFormLoading(true);
    try {
      await EquipmentService.deleteEquipment(selectedEq.id);
      AuditService.logEvent('EQUIPMENT_DELETED', 'Equipment', { id: selectedEq.id }, 7.0);
      EventBus.publish('EQUIPMENT_DELETED', { id: selectedEq.id });
      notify({ type: 'success', title: 'Deleted', message: 'Equipment deleted.' });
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
        item.serialNumber.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q)
      );
    }
    return result;
  }, [data, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const columns = useMemo<ColumnDef<Equipment>[]>(() => [
    { accessorKey: 'serialNumber', header: 'Serial #', sortable: true },
    { accessorKey: 'name', header: 'Equipment Name', sortable: true },
    { accessorKey: 'category', header: 'Category' },
    { accessorKey: 'manufacturer', header: 'Manufacturer' },
    { 
      accessorKey: 'status', 
      header: 'Status',
      sortable: true,
      cell: (item) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          item.status === 'Available' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
          item.status === 'Rented' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
          item.status === 'Reserved' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
          'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
        }`}>
          {item.status}
        </span>
      )
    },
    { accessorKey: 'condition', header: 'Condition' },
    { 
      accessorKey: 'id', 
      header: 'Actions',
      cell: (item) => (
        <div className="flex gap-3 items-center">
          <ProtectedUI module="equipment" action="write">
            <button className="text-primary text-sm font-medium hover:underline focus:outline-none" onClick={() => handleEdit(item)}>Edit</button>
          </ProtectedUI>
          <ProtectedUI module="equipment" action="delete">
            <button className="text-red-600 dark:text-red-400 text-sm font-medium hover:underline focus:outline-none" onClick={() => handleDeletePrompt(item)}>Delete</button>
          </ProtectedUI>
        </div>
      )
    }
  ], []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Equipment Catalog</h1>
          <p className="text-muted-foreground mt-1">Manage medical inventory and availability across the network.</p>
        </div>
        <ProtectedUI module="equipment" action="write">
          <Button onClick={handleAdd} className="font-medium text-sm shadow-sm hover:shadow-md transition-all">
            Add Equipment
          </Button>
        </ProtectedUI>
      </div>

      <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden p-2">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground animate-pulse">Loading catalog...</div>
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

      {/* Equipment Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedEq ? 'Edit Equipment' : 'Add Equipment'}</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Serial Number <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.serialNumber || ''} 
                onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. SN-12345"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Name <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.name || ''} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. Premium Wheelchair"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Category</label>
              <input 
                type="text" 
                value={formData.category || ''} 
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. Mobility"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Manufacturer</label>
              <input 
                type="text" 
                value={formData.manufacturer || ''} 
                onChange={(e) => setFormData({...formData, manufacturer: e.target.value})}
                className="w-full h-10 rounded-md border border-input bg-background px-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. MedTech Inc."
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)} disabled={formLoading}>Cancel</Button>
            <Button onClick={saveEquipment} loading={formLoading}>Save Equipment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog 
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Equipment"
        description={`Are you sure you want to delete ${selectedEq?.name}? This action cannot be undone.`}
        variant="destructive"
        confirmLabel="Delete"
        onConfirm={deleteEquipment}
        loading={formLoading}
      />
    </div>
  );
};
