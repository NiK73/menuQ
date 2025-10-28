'use client';

import { useState, useEffect } from 'react';
import { X, Edit2, Trash2, Search } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface ManageMenuItemsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
  tenantId: string;
}

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  isAvailable: boolean;
  isVegetarian?: boolean;
  category: {
    id: string;
    name: string;
  };
}

interface EditFormData {
  name: string;
  description: string;
  price: string;
  image: string;
  isAvailable: boolean;
  isVegetarian: boolean;
}

export default function ManageMenuItemsModal({ isOpen, onClose, onUpdate, tenantId }: ManageMenuItemsModalProps) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData>({
    name: '',
    description: '',
    price: '',
    image: '',
    isAvailable: true,
    isVegetarian: false,
  });

  useEffect(() => {
    if (isOpen) {
      fetchMenuItems();
    }
  }, [isOpen, tenantId]);

  useEffect(() => {
    // Use a separate effect to avoid setState during render
    const timeoutId = setTimeout(() => {
      if (searchQuery) {
        const filtered = items.filter(item => 
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredItems(filtered);
      } else {
        setFilteredItems(items);
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, items]);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/tenants/${tenantId}/menu/categories?includeItems=true`);
      
      // Flatten items from all categories
      const allItems: MenuItem[] = [];
      response.data.forEach((category: any) => {
        if (category.items) {
          category.items.forEach((item: any) => {
            allItems.push({
              ...item,
              category: {
                id: category.id,
                name: category.name,
              },
            });
          });
        }
      });
      
      setItems(allItems);
      setFilteredItems(allItems);
    } catch (error) {
      toast.error('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItemId(item.id);
    setEditFormData({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      image: item.image || '',
      isAvailable: item.isAvailable,
      isVegetarian: item.isVegetarian || false,
    });
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setEditFormData({
      name: '',
      description: '',
      price: '',
      image: '',
      isAvailable: true,
      isVegetarian: false,
    });
  };

  const handleSaveEdit = async (itemId: string) => {
    if (!editFormData.name || !editFormData.price) {
      toast.error('Name, price, and food type are required');
      return;
    }

    try {
      await api.put(`/tenants/${tenantId}/menu/items/${itemId}`, {
        name: editFormData.name,
        description: editFormData.description,
        price: parseFloat(editFormData.price),
        image: editFormData.image,
        isAvailable: editFormData.isAvailable,
        isVegetarian: editFormData.isVegetarian,
      });

      toast.success('Item updated successfully!');
      setEditingItemId(null);
      fetchMenuItems();
      onUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update item');
    }
  };

  const handleDelete = async (itemId: string, itemName: string) => {
    if (!confirm(`Are you sure you want to delete "${itemName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/tenants/${tenantId}/menu/items/${itemId}`);
      toast.success('Item deleted successfully!');
      fetchMenuItems();
      onUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete item');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-lg">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manage Menu Items</h2>
            <p className="text-sm text-gray-500 mt-1">{items.length} items total</p>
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
              placeholder="Search by item name or category..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchQuery ? 'No items found matching your search' : 'No menu items yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-orange-300 transition-colors"
                >
                  {editingItemId === item.id ? (
                    /* Edit Mode */
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Name * ({editFormData.name.length}/50)
                          </label>
                          <input
                            type="text"
                            value={editFormData.name}
                            onChange={(e) => {
                              if (e.target.value.length <= 50) {
                                setEditFormData({ ...editFormData, name: e.target.value });
                              }
                            }}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                            maxLength={50}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Price (₹) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={editFormData.price}
                            onChange={(e) => setEditFormData({ ...editFormData, price: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Description ({editFormData.description.length}/200)
                        </label>
                        <textarea
                          value={editFormData.description}
                          onChange={(e) => {
                            if (e.target.value.length <= 200) {
                              setEditFormData({ ...editFormData, description: e.target.value });
                            }
                          }}
                          rows={2}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                          maxLength={200}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Image URL
                        </label>
                        <input
                          type="url"
                          value={editFormData.image}
                          onChange={(e) => setEditFormData({ ...editFormData, image: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                      <div className="space-y-3">
                        {/* Food Type */}
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-2">
                            Food Type *
                          </label>
                          <div className="flex gap-4">
                            <label className="flex items-center cursor-pointer">
                              <input
                                type="radio"
                                name={`foodType-${item.id}`}
                                checked={editFormData.isVegetarian === true}
                                onChange={() => setEditFormData({ ...editFormData, isVegetarian: true })}
                                className="w-4 h-4 text-green-500 border-gray-300 focus:ring-green-500"
                              />
                              <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                Vegetarian
                              </span>
                            </label>
                            <label className="flex items-center cursor-pointer">
                              <input
                                type="radio"
                                name={`foodType-${item.id}`}
                                checked={editFormData.isVegetarian === false}
                                onChange={() => setEditFormData({ ...editFormData, isVegetarian: false })}
                                className="w-4 h-4 text-red-500 border-gray-300 focus:ring-red-500"
                              />
                              <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
                                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                Non-Vegetarian
                              </span>
                            </label>
                          </div>
                        </div>
                        
                        {/* Availability */}
                        <div>
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={editFormData.isAvailable}
                              onChange={(e) => setEditFormData({ ...editFormData, isAvailable: e.target.checked })}
                              className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">Available for ordering</span>
                          </label>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleSaveEdit(item.id)}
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
                          <h3 className="font-semibold text-gray-900">{item.name}</h3>
                          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                            {item.category.name}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded flex items-center gap-1 ${
                            item.isVegetarian 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${
                              item.isVegetarian ? 'bg-green-500' : 'bg-red-500'
                            }`}></span>
                            {item.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
                          </span>
                          {!item.isAvailable && (
                            <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded">
                              Unavailable
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                        )}
                        <p className="text-lg font-bold text-orange-600">₹{Number(item.price).toFixed(2)}</p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit item"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.name)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete item"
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

