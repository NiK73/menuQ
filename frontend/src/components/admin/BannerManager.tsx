'use client';

import { useState, useEffect } from 'react';
import { X, Plus, Edit2, Trash2, ChevronUp, ChevronDown, Save, Image as ImageIcon } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface BannerManagerProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string;
}

interface Banner {
  id: string;
  title?: string;
  image: string;
  link?: string;
  position: number;
  isActive: boolean;
}

interface BannerFormData {
  title: string;
  image: string;
  link: string;
}

export default function BannerManager({ isOpen, onClose, tenantId }: BannerManagerProps) {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState<BannerFormData>({
    title: '',
    image: '',
    link: '',
  });

  useEffect(() => {
    if (isOpen) {
      fetchBanners();
    }
  }, [isOpen, tenantId]);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/tenants/${tenantId}/menu/banners/admin`);
      setBanners(response.data);
      setHasChanges(false);
    } catch (error) {
      console.error('Error fetching banners:', error);
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ title: '', image: '', link: '' });
    setShowAddForm(false);
    setEditingBanner(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.image) {
      toast.error('Image URL is required');
      return;
    }

    setLoading(true);
    try {
      if (editingBanner) {
        // Update existing banner
        await api.put(`/tenants/${tenantId}/menu/banners/${editingBanner.id}`, formData);
        toast.success('Banner updated successfully!');
      } else {
        // Create new banner
        await api.post(`/tenants/${tenantId}/menu/banners`, formData);
        toast.success('Banner added successfully!');
      }
      
      resetForm();
      fetchBanners();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save banner');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title || '',
      image: banner.image,
      link: banner.link || '',
    });
    setShowAddForm(true);
  };

  const handleDelete = async (bannerId: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) {
      return;
    }

    setLoading(true);
    try {
      await api.delete(`/tenants/${tenantId}/menu/banners/${bannerId}`);
      toast.success('Banner deleted successfully!');
      fetchBanners();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete banner');
    } finally {
      setLoading(false);
    }
  };

  const moveBanner = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === banners.length - 1)
    ) {
      return;
    }

    const newBanners = [...banners];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    [newBanners[index], newBanners[swapIndex]] = [newBanners[swapIndex], newBanners[index]];
    
    // Update positions
    newBanners.forEach((banner, idx) => {
      banner.position = idx;
    });

    setBanners(newBanners);
    setHasChanges(true);
  };

  const handleSaveOrder = async () => {
    try {
      setLoading(true);
      const reorderData = banners.map((banner, index) => ({
        id: banner.id,
        position: index,
      }));

      await api.post(`/tenants/${tenantId}/menu/banners/reorder`, { reorderData });
      toast.success('Banner order updated successfully!');
      setHasChanges(false);
    } catch (error: any) {
      console.error('Error reordering banners:', error);
      toast.error(error.response?.data?.error || 'Failed to update banner order');
    } finally {
      setLoading(false);
    }
  };

  const toggleBannerStatus = async (banner: Banner) => {
    try {
      await api.put(`/tenants/${tenantId}/menu/banners/${banner.id}`, {
        isActive: !banner.isActive
      });
      toast.success(`Banner ${banner.isActive ? 'deactivated' : 'activated'} successfully!`);
      fetchBanners();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update banner status');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manage Banners</h2>
            <p className="text-sm text-gray-500 mt-1">
              {banners.length}/5 banners • Banners appear on your restaurant landing page
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
          <button
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            disabled={banners.length >= 5}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            Add Banner
          </button>
          
          {hasChanges && (
            <button
              onClick={handleSaveOrder}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              Save Order
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Add/Edit Form */}
          {showAddForm && (
            <div className="mb-6 p-4 border border-orange-200 rounded-lg bg-orange-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {editingBanner ? 'Edit Banner' : 'Add New Banner'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title (optional)
                      <span className="text-xs text-gray-500 ml-2">
                        ({formData.title.length}/100)
                      </span>
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => {
                        if (e.target.value.length <= 100) {
                          setFormData({ ...formData, title: e.target.value });
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="e.g., Special Offer"
                      maxLength={100}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Link (optional)
                    </label>
                    <input
                      type="url"
                      value={formData.link}
                      onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="https://example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="https://example.com/banner-image.jpg"
                    required
                  />
                  {formData.image && (
                    <div className="mt-2">
                      <img
                        src={formData.image}
                        alt="Banner preview"
                        className="w-full max-w-md h-32 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Saving...' : editingBanner ? 'Update Banner' : 'Add Banner'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Banners List */}
          {loading && !banners.length ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-500 border-t-transparent" />
            </div>
          ) : banners.length === 0 ? (
            <div className="text-center py-10">
              <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-500">No banners yet</p>
              <p className="text-sm text-gray-400">Add your first banner to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {banners.map((banner, index) => (
                <div key={banner.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center gap-4">
                  {/* Reorder Controls */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveBanner(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-600 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move up"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveBanner(index, 'down')}
                      disabled={index === banners.length - 1}
                      className="p-1 text-gray-600 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move down"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Banner Preview */}
                  <div className="flex-shrink-0">
                    <img
                      src={banner.image}
                      alt={banner.title || 'Banner'}
                      className="w-24 h-16 object-cover rounded-lg border border-gray-200"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>

                  {/* Banner Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-800">
                        {banner.title || 'Untitled Banner'}
                      </h3>
                      <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-600 rounded">
                        Position {index + 1}
                      </span>
                      {!banner.isActive && (
                        <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded">
                          Inactive
                        </span>
                      )}
                    </div>
                    {banner.link && (
                      <p className="text-sm text-blue-600 truncate">🔗 {banner.link}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleBannerStatus(banner)}
                      className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                        banner.isActive
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {banner.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => handleEdit(banner)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit banner"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(banner.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {hasChanges && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ You have unsaved changes to banner order. Click "Save Order" to apply changes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}