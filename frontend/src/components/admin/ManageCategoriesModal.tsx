'use client';
import { useState, useEffect } from 'react';
import Modal from '@/components/Modal';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { Edit, Trash2, ChevronUp, ChevronDown, Save } from 'lucide-react';

interface ManageCategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
  tenantId: string;
}

interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  position: number;
  isActive: boolean;
}

export default function ManageCategoriesModal({ isOpen, onClose, onUpdate, tenantId }: ManageCategoriesModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Category>>({});

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen, tenantId]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/tenants/${tenantId}/menu/categories`);
      setCategories(response.data);
      setHasChanges(false);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const moveCategory = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === categories.length - 1)
    ) {
      return;
    }

    const newCategories = [...categories];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    [newCategories[index], newCategories[swapIndex]] = [newCategories[swapIndex], newCategories[index]];
    
    // Update positions
    newCategories.forEach((cat, idx) => {
      cat.position = idx;
    });

    setCategories(newCategories);
    setHasChanges(true);
  };

  const handleSaveOrder = async () => {
    try {
      setLoading(true);
      const reorderData = categories.map((cat, index) => ({
        id: cat.id,
        position: index,
      }));

      await api.post(`/tenants/${tenantId}/menu/categories/reorder`, { reorderData });
      toast.success('Category order updated successfully!');
      setHasChanges(false);
      onUpdate();
    } catch (error: any) {
      console.error('Error reordering categories:', error);
      toast.error(error.response?.data?.error || 'Failed to update category order');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setEditFormData({
      name: category.name,
      description: category.description,
      image: category.image,
      isActive: category.isActive,
    });
  };

  const handleSaveEdit = async () => {
    if (!editingCategory) return;

    if (!editFormData.name) {
      toast.error('Category name is required.');
      return;
    }

    setLoading(true);
    try {
      await api.put(`/tenants/${tenantId}/menu/categories/${editingCategory.id}`, {
        name: editFormData.name,
        description: editFormData.description,
        image: editFormData.image,
        isActive: editFormData.isActive,
      });
      toast.success('Category updated successfully!');
      setEditingCategory(null);
      fetchCategories();
      onUpdate();
    } catch (error: any) {
      console.error('Error updating category:', error);
      toast.error(error.response?.data?.error || 'Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (!window.confirm('Are you sure you want to delete this category? All menu items in this category will also be deleted. This action cannot be undone.\n\nNote: If any items have been ordered, deletion will be prevented to preserve order history. In that case, you can deactivate the category instead.')) {
      return;
    }

    setLoading(true);
    try {
      await api.delete(`/tenants/${tenantId}/menu/categories/${categoryId}`);
      toast.success('Category deleted successfully!');
      fetchCategories();
      onUpdate();
    } catch (error: any) {
      console.error('Error deleting category:', error);
      const errorMessage = error.response?.data?.error || 'Failed to delete category';
      
      // If deletion failed due to existing orders, offer deactivation as alternative
      if (errorMessage.includes('have been ordered')) {
        const shouldDeactivate = window.confirm(
          `${errorMessage}\n\nWould you like to deactivate this category instead? This will hide it from customers while preserving order history.`
        );
        
        if (shouldDeactivate) {
          try {
            await api.patch(`/tenants/${tenantId}/menu/categories/${categoryId}/deactivate`);
            toast.success('Category deactivated successfully!');
            fetchCategories();
            onUpdate();
          } catch (deactivateError: any) {
            toast.error(deactivateError.response?.data?.error || 'Failed to deactivate category');
          }
        }
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Categories">
      <div className="mb-4 flex justify-between items-center">
        <p className="text-sm text-gray-600">{categories.length} categories total</p>
        {hasChanges && (
          <button
            onClick={handleSaveOrder}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Save Order
          </button>
        )}
      </div>

      {loading && !categories.length ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-500 border-t-transparent" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <p className="text-lg font-medium">No categories found.</p>
          <p className="text-sm">Add some categories first.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {categories.map((category, index) => (
            <div key={category.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center gap-3">
              {editingCategory?.id === category.id ? (
                <div className="flex-1 space-y-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-500">
                      Name * ({(editFormData.name || '').length}/30)
                    </label>
                    <input
                      type="text"
                      value={editFormData.name || ''}
                      onChange={(e) => {
                        if (e.target.value.length <= 30) {
                          setEditFormData({ ...editFormData, name: e.target.value });
                        }
                      }}
                      className="w-full px-2 py-1 border rounded-md text-sm"
                      maxLength={30}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500">
                      Description ({(editFormData.description || '').length}/150)
                    </label>
                    <textarea
                      value={editFormData.description || ''}
                      onChange={(e) => {
                        if (e.target.value.length <= 150) {
                          setEditFormData({ ...editFormData, description: e.target.value });
                        }
                      }}
                      rows={2}
                      className="w-full px-2 py-1 border rounded-md text-sm resize-none"
                      maxLength={150}
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500">Image URL</label>
                    <input
                      type="url"
                      value={editFormData.image || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, image: e.target.value })}
                      className="w-full px-2 py-1 border rounded-md text-sm"
                      placeholder="https://example.com/image.jpg"
                    />
                    {editFormData.image && (
                      <div className="mt-1">
                        <img
                          src={editFormData.image}
                          alt="Category preview"
                          className="w-12 h-12 object-cover rounded border border-gray-200"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={editFormData.isActive || false}
                        onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                        className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-gray-700">Active</span>
                    </label>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={handleSaveEdit}
                      className="px-3 py-1 bg-orange-500 text-white rounded-md text-sm hover:bg-orange-600 transition-colors"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setEditingCategory(null)}
                      className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md text-sm hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveCategory(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-600 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move up"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveCategory(index, 'down')}
                      disabled={index === categories.length - 1}
                      className="p-1 text-gray-600 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move down"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {category.image && (
                    <div className="flex-shrink-0">
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <h3 className="text-md font-semibold text-gray-800">
                      {index + 1}. {category.name}
                      {!category.isActive && (
                        <span className="ml-2 text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded">
                          Inactive
                        </span>
                      )}
                    </h3>
                    {category.description && (
                      <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(category)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit category"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(category.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete category"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {hasChanges && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            ⚠️ You have unsaved changes. Click "Save Order" to apply the new category sequence.
          </p>
        </div>
      )}
    </Modal>
  );
}

