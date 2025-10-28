'use client';

import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import AddCategoryModal from './AddCategoryModal';

interface AddMenuItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  tenantId: string;
}

interface Category {
  id: string;
  name: string;
}

export default function AddMenuItemModal({ isOpen, onClose, onSuccess, tenantId }: AddMenuItemModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [formData, setFormData] = useState({
    categoryId: '',
    name: '',
    description: '',
    price: '',
    image: '',
    isVegetarian: null as boolean | null, // Make it mandatory
    isAvailable: true,
  });

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen, tenantId]);

  const fetchCategories = async () => {
    try {
      const response = await api.get(`/tenants/${tenantId}/menu/categories`);
      setCategories(response.data);
    } catch (error) {
      toast.error('Failed to load categories');
    }
  };

  const handleCategoryAdded = (newCategory: Category) => {
    setCategories([...categories, newCategory]);
    setFormData({ ...formData, categoryId: newCategory.id });
    setShowAddCategory(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.categoryId || !formData.name || !formData.price || formData.isVegetarian === null) {
      toast.error('Please fill in all required fields including vegetarian/non-vegetarian selection');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/tenants/${tenantId}/menu/items`, {
        ...formData,
        price: parseFloat(formData.price),
      });
      
      toast.success('Menu item added successfully!');
      setFormData({
        categoryId: '',
        name: '',
        description: '',
        price: '',
        image: '',
        isVegetarian: null,
        isAvailable: true,
      });
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add menu item');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Add Menu Item</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowAddCategory(true)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                title="Add new category"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">New</span>
              </button>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Item Name <span className="text-red-500">*</span>
              <span className="text-xs text-gray-500 ml-2">
                ({formData.name.length}/50)
              </span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => {
                if (e.target.value.length <= 50) {
                  setFormData({ ...formData, name: e.target.value });
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="e.g., Cappuccino"
              maxLength={50}
              required
            />
            {formData.name.length >= 45 && (
              <p className="text-xs text-amber-600 mt-1">
                {50 - formData.name.length} characters remaining
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (optional)
              <span className="text-xs text-gray-500 ml-2">
                ({formData.description.length}/200)
              </span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => {
                if (e.target.value.length <= 200) {
                  setFormData({ ...formData, description: e.target.value });
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
              rows={3}
              placeholder="Brief description of the item"
              maxLength={200}
            />
            {formData.description.length >= 180 && (
              <p className="text-xs text-amber-600 mt-1">
                {200 - formData.description.length} characters remaining
              </p>
            )}
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="e.g., 4.50"
              required
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image URL (optional)
            </label>
            <input
              type="url"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* Food Type - Mandatory */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Food Type <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-6">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="foodType"
                  checked={formData.isVegetarian === true}
                  onChange={() => setFormData({ ...formData, isVegetarian: true })}
                  className="w-4 h-4 text-green-500 border-gray-300 focus:ring-green-500"
                  required
                />
                <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  Vegetarian
                </span>
              </label>

              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="foodType"
                  checked={formData.isVegetarian === false}
                  onChange={() => setFormData({ ...formData, isVegetarian: false })}
                  className="w-4 h-4 text-red-500 border-gray-300 focus:ring-red-500"
                  required
                />
                <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
                  <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                  Non-Vegetarian
                </span>
              </label>
            </div>
            {formData.isVegetarian === null && (
              <p className="text-xs text-red-500 mt-1">Please select either Vegetarian or Non-Vegetarian</p>
            )}
          </div>

          {/* Availability */}
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
              />
              <span className="ml-2 text-sm text-gray-700">Available for ordering</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding...' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>

      {/* Add Category Modal */}
      <AddCategoryModal
        isOpen={showAddCategory}
        onClose={() => setShowAddCategory(false)}
        onSuccess={handleCategoryAdded}
        tenantId={tenantId}
      />
    </div>
  );
}

