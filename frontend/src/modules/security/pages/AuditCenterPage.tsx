import React, { useEffect, useState, useMemo } from 'react';
import { AuditService } from '../../../services/AuditService';
import type { AuditLogEntry } from '../../../services/AuditService';
import { DataGrid } from '../../../components/ui/DataGrid';
import type { ColumnDef } from '../../../components/ui/DataGrid';
import { Button } from '../../../components/ui/button';
import { Download, RefreshCw, ShieldAlert, Activity } from 'lucide-react';
import { useNotification } from '../../../providers/NotificationProvider';

export const AuditCenterPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const { notify } = useNotification();

  // Search & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await AuditService.getAuditLogs();
      // Sort by newest first
      setLogs(data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    } catch (e) {
      notify({ type: 'error', title: 'Audit Sync Failed', message: 'Unable to retrieve security logs.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleRefresh = async () => {
    await fetchLogs();
    notify({ type: 'info', title: 'Logs Synced', message: 'Audit center is up to date.' });
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      // Mock CSV generation delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const headers = ['Event ID', 'Timestamp', 'Action', 'Module', 'Correlation ID', 'Risk Score'];
      const csvContent = [
        headers.join(','),
        ...logs.map(l => `${l.id},${new Date(l.timestamp).toISOString()},${l.action},${l.module},${l.correlationId || ''},${l.riskScore}`)
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `audit_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      AuditService.logEvent('AUDIT_LOGS_EXPORTED', 'Security', { count: logs.length }, 5.0);
      notify({ type: 'success', title: 'Export Complete', message: 'Audit logs downloaded successfully.' });
    } catch (e) {
      notify({ type: 'error', title: 'Export Failed', message: 'Could not generate CSV file.' });
    } finally {
      setIsExporting(false);
    }
  };

  // Filter and Pagination Data
  const filteredData = useMemo(() => {
    let result = logs;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.action.toLowerCase().includes(q) || 
        item.module.toLowerCase().includes(q) ||
        (item.correlationId && item.correlationId.toLowerCase().includes(q))
      );
    }
    return result;
  }, [logs, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const columns = useMemo<ColumnDef<AuditLogEntry>[]>(() => [
    { accessorKey: 'id', header: 'Event ID', sortable: true },
    { 
      accessorKey: 'timestamp', 
      header: 'Timestamp', 
      sortable: true,
      cell: (item) => new Date(item.timestamp).toLocaleString()
    },
    { 
      accessorKey: 'action', 
      header: 'Action', 
      sortable: true,
      cell: (item) => (
        <span className={`font-mono text-xs font-semibold px-2 py-1 rounded bg-muted/50 ${item.action.includes('DENIED') || item.action.includes('FAILURE') || item.action.includes('DELETED') ? 'text-red-500 dark:text-red-400' : 'text-primary'}`}>
          {item.action}
        </span>
      )
    },
    { accessorKey: 'module', header: 'Module', sortable: true },
    { accessorKey: 'correlationId', header: 'Correlation ID' },
    { 
      accessorKey: 'riskScore', 
      header: 'Risk', 
      sortable: true,
      cell: (item) => (
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
          item.riskScore >= 8 ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 border border-red-200 dark:border-red-800' :
          item.riskScore >= 4 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800' :
          'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 border border-green-200 dark:border-green-800'
        }`}>
          {item.riskScore.toFixed(1)}
        </span>
      )
    }
  ], []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ShieldAlert className="w-7 h-7 text-primary" />
            Audit Center
          </h1>
          <p className="text-muted-foreground mt-1">Immutable ledger of security events, access logs, and MLAC evaluations.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleRefresh} disabled={loading} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Sync Logs
          </Button>
          <Button onClick={handleExportCSV} loading={isExporting} className="gap-2 shadow-sm">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
         <div className="bg-card border border-border p-5 rounded-xl shadow-sm flex items-center justify-between">
           <div>
             <p className="text-sm font-medium text-muted-foreground">Total Events (24h)</p>
             <p className="text-2xl font-bold mt-1">{logs.length}</p>
           </div>
           <Activity className="w-8 h-8 text-blue-500 opacity-80" />
         </div>
         <div className="bg-card border border-border p-5 rounded-xl shadow-sm flex items-center justify-between">
           <div>
             <p className="text-sm font-medium text-muted-foreground">Critical Events</p>
             <p className="text-2xl font-bold mt-1 text-red-500">{logs.filter(l => l.riskScore >= 8).length}</p>
           </div>
           <ShieldAlert className="w-8 h-8 text-red-500 opacity-80" />
         </div>
      </div>

      <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden p-2">
        {loading && logs.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground animate-pulse">Establishing secure connection to audit streams...</div>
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
    </div>
  );
};
