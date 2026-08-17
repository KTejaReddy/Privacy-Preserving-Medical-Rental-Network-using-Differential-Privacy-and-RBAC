import React, { useState } from 'react';
import { Button } from './Button';

export interface ColumnDef<T> {
  header: string;
  accessorKey: keyof T | string;
  cell?: (item: T) => React.ReactNode;
  sortable?: boolean;
  visible?: boolean;
}

interface DataGridProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  isLoading?: boolean;
  emptyStateMessage?: string;
  enableSearch?: boolean;
  onSearch?: (query: string) => void;
  pagination?: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
}

export function DataGrid<T>({ 
  data, 
  columns, 
  isLoading, 
  emptyStateMessage = "No records found.",
  enableSearch,
  onSearch,
  pagination
}: DataGridProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (onSearch) onSearch(e.target.value);
  };

  const visibleColumns = columns.filter(c => c.visible !== false);

  return (
    <div className="space-y-4">
      {enableSearch && (
        <div className="flex items-center justify-between">
          <input 
            type="text" 
            placeholder="Search..." 
            value={searchQuery}
            onChange={handleSearch}
            className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Export CSV</Button>
            <Button variant="outline" size="sm">Columns</Button>
          </div>
        </div>
      )}
      
      <div className="rounded-md border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground w-10">
                <input type="checkbox" className="rounded border-gray-300" />
              </th>
              {visibleColumns.map((col, i) => (
                <th key={i} className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={visibleColumns.length + 1} className="h-24 text-center">
                  <div className="flex items-center justify-center space-x-2 text-muted-foreground">
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                    <span>Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + 1} className="h-24 text-center text-muted-foreground">
                  {emptyStateMessage}
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-border transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <td className="p-4 align-middle">
                    <input type="checkbox" className="rounded border-gray-300" />
                  </td>
                  {visibleColumns.map((col, colIndex) => (
                    <td key={colIndex} className="p-4 align-middle">
                      {col.cell ? col.cell(row) : (row as any)[col.accessorKey]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex items-center justify-between px-2 text-sm">
          <div className="text-muted-foreground">
            Showing page {pagination.currentPage} of {pagination.totalPages}
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              disabled={pagination.currentPage <= 1}
              onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
            >
              Previous
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={pagination.currentPage >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
