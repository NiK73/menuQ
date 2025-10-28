'use client';

import { useState, useEffect } from 'react';
import { X, Edit2, Trash2, QrCode, Search } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface ManageTablesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
  tenantId: string;
}

interface Table {
  id: string;
  name: string;
  tableNumber: string;
  capacity?: number;
  location?: string;
  qrCodeUrl?: string;
  isActive: boolean;
}

interface EditFormData {
  name: string;
  capacity: string;
  location: string;
  isActive: boolean;
}

export default function ManageTablesModal({ isOpen, onClose, onUpdate, tenantId }: ManageTablesModalProps) {
  const [tables, setTables] = useState<Table[]>([]);
  const [filteredTables, setFilteredTables] = useState<Table[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingTableId, setEditingTableId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData>({
    name: '',
    capacity: '',
    location: '',
    isActive: true,
  });

  useEffect(() => {
    if (isOpen) {
      fetchTables();
    }
  }, [isOpen, tenantId]);

  useEffect(() => {
    // Use a separate effect to avoid setState during render
    const timeoutId = setTimeout(() => {
      if (searchQuery) {
        const filtered = tables.filter(table => 
          table.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          table.tableNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          table.location?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredTables(filtered);
      } else {
        setFilteredTables(tables);
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, tables]);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/tenants/${tenantId}/tables`);
      setTables(response.data);
      setFilteredTables(response.data);
    } catch (error) {
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (table: Table) => {
    setEditingTableId(table.id);
    setEditFormData({
      name: table.name,
      capacity: table.capacity?.toString() || '',
      location: table.location || '',
      isActive: table.isActive,
    });
  };

  const handleCancelEdit = () => {
    setEditingTableId(null);
    setEditFormData({
      name: '',
      capacity: '',
      location: '',
      isActive: true,
    });
  };

  const handleSaveEdit = async (tableId: string) => {
    if (!editFormData.name) {
      toast.error('Table name is required');
      return;
    }

    try {
      await api.put(`/tenants/${tenantId}/tables/${tableId}`, {
        name: editFormData.name,
        capacity: editFormData.capacity ? parseInt(editFormData.capacity) : undefined,
        location: editFormData.location || undefined,
        isActive: editFormData.isActive,
      });

      toast.success('Table updated successfully!');
      setEditingTableId(null);
      fetchTables();
      onUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update table');
    }
  };

  const handleDelete = async (tableId: string, tableName: string) => {
    if (!confirm(`Are you sure you want to delete "${tableName}"? This will also delete its QR code. This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/tenants/${tenantId}/tables/${tableId}`);
      toast.success('Table deleted successfully!');
      fetchTables();
      onUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete table');
    }
  };

  const handleViewQR = (qrCodeUrl?: string) => {
    if (!qrCodeUrl) {
      toast.error('QR code not available');
      return;
    }
    window.open(qrCodeUrl, '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-lg">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manage Tables</h2>
            <p className="text-sm text-gray-500 mt-1">{tables.length} tables total</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b bg-gray-50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by table name, number, or location..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Tables List */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
            </div>
          ) : filteredTables.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchQuery ? 'No tables found matching your search' : 'No tables yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTables.map((table) => (
                <div
                  key={table.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-orange-300 transition-colors"
                >
                  {editingTableId === table.id ? (
                    /* Edit Mode */
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Table Name * ({editFormData.name.length}/20)
                          </label>
                          <input
                            type="text"
                            value={editFormData.name}
                            onChange={(e) => {
                              if (e.target.value.length <= 20) {
                                setEditFormData({ ...editFormData, name: e.target.value });
                              }
                            }}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                            maxLength={20}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Capacity (seats)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={editFormData.capacity}
                            onChange={(e) => setEditFormData({ ...editFormData, capacity: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Location ({editFormData.location.length}/50)
                        </label>
                        <input
                          type="text"
                          value={editFormData.location}
                          onChange={(e) => {
                            if (e.target.value.length <= 50) {
                              setEditFormData({ ...editFormData, location: e.target.value });
                            }
                          }}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                          maxLength={50}
                        />
                      </div>
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={editFormData.isActive}
                            onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                            className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Active</span>
                        </label>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleSaveEdit(table.id)}
                          className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
                        >
                          Save Changes
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* View Mode */
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900">{table.name}</h3>
                          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                            #{table.tableNumber}
                          </span>
                          {!table.isActive && (
                            <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded">
                              Inactive
                            </span>
                          )}
                        </div>
                        <div className="flex gap-4 text-sm text-gray-600 mb-2">
                          {table.capacity && (
                            <span>👥 {table.capacity} seats</span>
                          )}
                          {table.location && (
                            <span>📍 {table.location}</span>
                          )}
                        </div>
                        
                        {/* Table UUID for testing */}
                        <div className="mb-2 bg-blue-50 border border-blue-200 rounded p-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-blue-900 mb-1">Table UUID (for testing)</p>
                              <code className="text-xs text-blue-700 break-all font-mono block">{table.id}</code>
                            </div>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(table.id);
                                toast.success('Table UUID copied!');
                              }}
                              className="flex-shrink-0 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                              title="Copy UUID"
                            >
                              Copy
                            </button>
                          </div>
                          <div className="mt-2">
                            <button
                              onClick={() => {
                                const url = `http://localhost:3000/restaurant/${tenantId}/${table.id}`;
                                navigator.clipboard.writeText(url);
                                toast.success('Menu URL copied!');
                              }}
                              className="text-xs text-blue-700 hover:text-blue-800 underline"
                            >
                              📋 Copy menu URL for testing
                            </button>
                          </div>
                        </div>
                        
                        {table.qrCodeUrl && (
                          <button
                            onClick={() => handleViewQR(table.qrCodeUrl)}
                            className="text-xs text-orange-600 hover:text-orange-700 flex items-center gap-1"
                          >
                            <QrCode className="w-3 h-3" />
                            View QR Code
                          </button>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleEdit(table)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit table"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(table.id, table.name)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete table"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

