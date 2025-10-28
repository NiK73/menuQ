'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useRealTimeOrders } from '@/hooks/useRealTimeOrders';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import ConnectionStatus from '@/components/admin/ConnectionStatus';
import NotificationSettings from '@/components/admin/NotificationSettings';
import ThemeCustomizer from '@/components/admin/ThemeCustomizer';
import AddMenuItemModal from '@/components/admin/AddMenuItemModal';
import AddTableModal from '@/components/admin/AddTableModal';
import AddCategoryModal from '@/components/admin/AddCategoryModal';
import ManageMenuItemsModal from '@/components/admin/ManageMenuItemsModal';
import ManageTablesModal from '@/components/admin/ManageTablesModal';
import ManageCategoriesModal from '@/components/admin/ManageCategoriesModal';
import BannerManager from '@/components/admin/BannerManager';
import RestaurantSettings from '@/components/admin/RestaurantSettings';

interface DashboardStats {
  pendingOrders: number;
  menuItems: number;
  tables: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({ pendingOrders: 0, menuItems: 0, tables: 0 });
  const [loading, setLoading] = useState(true);

  // Real-time orders hook
  const { 
    orders, 
    isConnected, 
    refresh: refreshOrders,
    getPendingOrders 
  } = useRealTimeOrders({
    tenantId: user?.tenantId || '',
    enabled: isAuthenticated && !!user?.tenantId,
    pollingInterval: 8000, // 8 seconds for dashboard
    onNewOrder: (order) => {
      // Play notification sound or show special alert
      console.log('New order received:', order);
    },
    onOrderUpdate: (order) => {
      console.log('Order updated:', order);
    },
  });
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showManageItemsModal, setShowManageItemsModal] = useState(false);
  const [showManageTablesModal, setShowManageTablesModal] = useState(false);
  const [showManageCategoriesModal, setShowManageCategoriesModal] = useState(false);
  const [showThemeCustomizer, setShowThemeCustomizer] = useState(false);
  const [showBannerManager, setShowBannerManager] = useState(false);
  const [showRestaurantSettings, setShowRestaurantSettings] = useState(false);

  const fetchStats = useCallback(async () => {
    if (!user?.tenantId) return;
    
    try {
      setLoading(true);
      
      // Fetch menu items
      const menuRes = await api.get(`/tenants/${user.tenantId}/menu/categories?includeItems=true`);
      const menuItems = menuRes.data.reduce((total: number, category: any) => 
        total + (category.items?.length || 0), 0
      );

      // Fetch tables
      const tablesRes = await api.get(`/tenants/${user.tenantId}/tables`);
      const tables = tablesRes.data.length;

      // Get pending orders from real-time hook
      const pendingOrders = getPendingOrders().length;

      setStats({ pendingOrders, menuItems, tables });
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  }, [user?.tenantId, getPendingOrders]);

  useEffect(() => {
    // Wait for auth to initialize before checking authentication
    if (!isInitialized) return;
    
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchStats();
    }
  }, [isAuthenticated, isInitialized, router, fetchStats]);

  // Update stats when orders change
  useEffect(() => {
    if (orders.length > 0) {
      const pendingOrders = getPendingOrders().length;
      setStats(prev => ({ ...prev, pendingOrders }));
    }
  }, [orders, getPendingOrders]);

  const handleItemAdded = () => {
    setShowAddItemModal(false);
    fetchStats();
    toast.success('Menu item added successfully!');
  };

  const handleTableAdded = () => {
    setShowAddTableModal(false);
    fetchStats();
    toast.success('Table added successfully!');
  };

  const handleCategoryAdded = () => {
    setShowAddCategoryModal(false);
    fetchStats();
    toast.success('Category added successfully!');
  };

  // Show loading spinner while auth is initializing or user is being redirected
  if (!isInitialized || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">
                Welcome back, {user?.name}!
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
              <div className="hidden sm:block">
                <NotificationSettings />
              </div>
              <ConnectionStatus 
                isConnected={isConnected} 
                onRefresh={refreshOrders}
              />
              <button
                onClick={() => {
                  useAuthStore.getState().clearUser();
                  router.push('/login');
                }}
                className="px-3 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-orange-100 rounded-md p-3">
                    <svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Pending Orders
                      </dt>
                      <dd className="text-2xl font-semibold text-gray-900">
                        {loading ? '...' : stats.pendingOrders}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowManageItemsModal(true)}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg hover:border-2 hover:border-orange-500 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-yellow-100 rounded-md p-3">
                    <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Menu Items
                      </dt>
                      <dd className="text-2xl font-semibold text-gray-900">
                        {loading ? '...' : stats.menuItems}
                      </dd>
                    </dl>
                  </div>
                </div>
                <p className="text-xs text-orange-600 mt-2">Click to manage →</p>
              </button>

              <button
                onClick={() => setShowManageTablesModal(true)}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg hover:border-2 hover:border-orange-500 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                    <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Tables
                      </dt>
                      <dd className="text-2xl font-semibold text-gray-900">
                        {loading ? '...' : stats.tables}
                      </dd>
                    </dl>
                  </div>
                </div>
                <p className="text-xs text-orange-600 mt-2">Click to manage →</p>
              </button>
            </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </div>
            <div className="p-4 sm:p-6 space-y-4">
              {/* Add Actions */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Add New</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button 
                    onClick={() => setShowAddCategoryModal(true)}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-gray-400 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">Add Category</span>
                  </button>

                  <button 
                    onClick={() => setShowAddItemModal(true)}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-gray-400 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">Add Menu Item</span>
                  </button>

                  <button 
                    onClick={() => setShowAddTableModal(true)}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-gray-400 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">Add Table</span>
                  </button>

                  <button 
                    onClick={() => router.push('/admin/orders')}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-gray-400 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">View Orders</span>
                  </button>
                </div>
              </div>

              {/* Manage Actions */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Manage & Organize</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button 
                    onClick={() => setShowManageCategoriesModal(true)}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-solid border-blue-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors bg-blue-50/50"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-blue-500 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">Reorder Categories</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowThemeCustomizer(true)}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-solid border-purple-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors bg-purple-50/50"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-purple-500 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">Customize Theme</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowBannerManager(true)}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-solid border-green-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors bg-green-50/50"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-green-500 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">Manage Banners</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowRestaurantSettings(true)}
                    className="flex flex-col items-center p-4 sm:p-6 border-2 border-solid border-indigo-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors bg-indigo-50/50"
                  >
                    <svg className="h-8 sm:h-10 w-8 sm:w-10 text-indigo-500 mb-2 sm:mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <span className="text-sm sm:text-base font-medium text-gray-700 text-center">Restaurant Settings</span>
                  </button>
                </div>
              </div>
            </div>
        </div>
      </main>

          {/* Modals */}
          <AddCategoryModal 
            isOpen={showAddCategoryModal}
            onClose={() => setShowAddCategoryModal(false)}
            onSuccess={handleCategoryAdded}
            tenantId={user?.tenantId || ''}
          />

          <AddMenuItemModal 
            isOpen={showAddItemModal}
            onClose={() => setShowAddItemModal(false)}
            onSuccess={handleItemAdded}
            tenantId={user?.tenantId || ''}
          />

          <AddTableModal 
            isOpen={showAddTableModal}
            onClose={() => setShowAddTableModal(false)}
            onSuccess={handleTableAdded}
            tenantId={user?.tenantId || ''}
          />

          <ManageMenuItemsModal 
            isOpen={showManageItemsModal}
            onClose={() => setShowManageItemsModal(false)}
            onUpdate={fetchStats}
            tenantId={user?.tenantId || ''}
          />

          <ManageTablesModal 
            isOpen={showManageTablesModal}
            onClose={() => setShowManageTablesModal(false)}
            onUpdate={fetchStats}
            tenantId={user?.tenantId || ''}
          />

          <ManageCategoriesModal 
            isOpen={showManageCategoriesModal}
            onClose={() => setShowManageCategoriesModal(false)}
            onUpdate={fetchStats}
            tenantId={user?.tenantId || ''}
          />

          <ThemeCustomizer 
            isOpen={showThemeCustomizer}
            onClose={() => setShowThemeCustomizer(false)}
          />

          <BannerManager 
            isOpen={showBannerManager}
            onClose={() => setShowBannerManager(false)}
            tenantId={user?.tenantId || ''}
          />

          <RestaurantSettings 
            isOpen={showRestaurantSettings}
            onClose={() => setShowRestaurantSettings(false)}
            tenantId={user?.tenantId || ''}
          />
        </div>
      );
    }