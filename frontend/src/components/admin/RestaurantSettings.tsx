'use client';

import { useState, useEffect } from 'react';
import { X, Save, Building, Mail, Phone, MapPin, FileText, Image as ImageIcon } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface RestaurantSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string;
}

interface TenantData {
  id: string;
  name: string;
  subdomain: string;
  email?: string;
  phone?: string;
  address?: string;
  description?: string;
  logo?: string;
}

export default function RestaurantSettings({ isOpen, onClose, tenantId }: RestaurantSettingsProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    description: '',
    logo: '',
  });

  useEffect(() => {
    if (isOpen && tenantId) {
      fetchTenantData();
    }
  }, [isOpen, tenantId]);

  const fetchTenantData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/tenants/${tenantId}/settings`);
      const tenantData = response.data;
      setTenant(tenantData);
      setFormData({
        name: tenantData.name || '',
        email: tenantData.email || '',
        phone: tenantData.phone || '',
        address: tenantData.address || '',
        description: tenantData.description || '',
        logo: tenantData.logo || '',
      });
    } catch (error) {
      console.error('Error fetching tenant data:', error);
      toast.error('Failed to load restaurant settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Restaurant name is required');
      return;
    }

    setSaving(true);
    try {
      const response = await api.put(`/tenants/${tenantId}/settings`, formData);
      setTenant(response.data);
      toast.success('Restaurant settings updated successfully!');
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update restaurant settings');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string, maxLength?: number) => {
    if (maxLength && value.length > maxLength) return;
    setFormData({ ...formData, [field]: value });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Restaurant Settings</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Update your restaurant information and branding
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-500 border-t-transparent" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Building className="w-5 h-5" />
                Basic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Restaurant Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Restaurant Name <span className="text-red-500">*</span>
                    <span className="text-xs text-gray-500 ml-2">
                      ({formData.name.length}/100)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value, 100)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g., Blue Cafe"
                    maxLength={100}
                    required
                  />
                  {formData.name.length >= 90 && (
                    <p className="text-xs text-amber-600 mt-1">
                      {100 - formData.name.length} characters remaining
                    </p>
                  )}
                </div>

                {/* Subdomain (Read-only) */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subdomain (Read-only)
                  </label>
                  <input
                    type="text"
                    value={tenant?.subdomain || ''}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Your restaurant URL: {tenant?.subdomain}.example.com
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Contact Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="restaurant@example.com"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                    <span className="text-xs text-gray-500 ml-2">
                      ({formData.phone.length}/20)
                    </span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value, 20)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="+1 (555) 123-4567"
                      maxLength={20}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Address & Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Location & Description
              </h3>
              
              <div className="space-y-4">
                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                    <span className="text-xs text-gray-500 ml-2">
                      ({formData.address.length}/500)
                    </span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                    <textarea
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value, 500)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                      rows={3}
                      placeholder="123 Main Street, City, State, ZIP"
                      maxLength={500}
                    />
                  </div>
                  {formData.address.length >= 450 && (
                    <p className="text-xs text-amber-600 mt-1">
                      {500 - formData.address.length} characters remaining
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                    <span className="text-xs text-gray-500 ml-2">
                      ({formData.description.length}/1000)
                    </span>
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value, 1000)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                      rows={4}
                      placeholder="Tell customers about your restaurant..."
                      maxLength={1000}
                    />
                  </div>
                  {formData.description.length >= 900 && (
                    <p className="text-xs text-amber-600 mt-1">
                      {1000 - formData.description.length} characters remaining
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Branding */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Branding
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={formData.logo}
                  onChange={(e) => handleInputChange('logo', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="https://example.com/logo.png"
                />
                {formData.logo && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 mb-2">Logo Preview:</p>
                    <img
                      src={formData.logo}
                      alt="Logo preview"
                      className="h-16 w-auto object-contain border border-gray-200 rounded-lg p-2 bg-gray-50"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Settings
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}