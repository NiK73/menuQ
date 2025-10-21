'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import AddMenuItemModal from '@/components/admin/AddMenuItemModal';
import AddTableModal from '@/components/admin/AddTableModal';
import AddCategoryModal from '@/components/admin/AddCategoryModal';
import ManageMenuItemsModal from '@/components/admin/ManageMenuItemsModal';
import ManageTablesModal from '@/components/admin/ManageTablesModal';
import ManageCategoriesModal from '@/components/admin/ManageCategoriesModal';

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
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showManageItemsModal, setShowManageItemsModal] = useState(false);
  const [showManageTablesModal, setShowManageTablesModal] = useState(false);
  const [showManageCategoriesModal, setShowManageCategoriesModal] = useState(false);

  useEffect(() => {
    // Wait for auth to initialize before checking authentication
    if (!isInitialized) return;
    
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchStats();
    }
  }, [isAuthenticated, isInitialized, router]);

  const fetchStats = async () => {
    if (!user?.tenantId) return;
    
    try {
      setLoading(true);
      
      // Fetch orders
      const ordersRes = await api.get(`/tenants/${user.tenantId}/orders`);
      const ordersData = Array.isArray(ordersRes.data) ? ordersRes.data : ordersRes.data.orders || [];
      const pendingOrders = ordersData.filter((order: any) => 
        order.status === 'PENDING' || order.status === 'PREPARING' || order.status === 'READY'
      ).length;

      // Fetch menu items
      const menuRes = await api.get(`/tenants/${user.tenantId}/menu/categories?includeItems=true`);
      const menuItems = menuRes.data.reduce((total: number, category: any) => 
        total + (category.items?.length || 0), 0
      );

      // Fetch tables
      const tablesRes = await api.get(`/tenants/${user.tenantId}/tables`);
      const tables = tablesRes.data.length;

      setStats({ pendingOrders, menuItems, tables });
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">
                Welcome back, {user?.name}!
              </p>
            </div>
            <button
              onClick={() => {
                useAuthStore.getState().clearUser();
                router.push('/login');
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Logout
            </button>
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
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </div>
            <div className="p-6 space-y-4">
              {/* Add Actions */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Add New</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <button 
                    onClick={() => setShowAddCategoryModal(true)}
                    className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-10 w-10 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                    <span className="text-base font-medium text-gray-700">Add Category</span>
                  </button>

                  <button 
                    onClick={() => setShowAddItemModal(true)}
                    className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-10 w-10 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="text-base font-medium text-gray-700">Add Menu Item</span>
                  </button>

                  <button 
                    onClick={() => setShowAddTableModal(true)}
                    className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-10 w-10 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-base font-medium text-gray-700">Add Table</span>
                  </button>

                  <button 
                    onClick={() => router.push('/admin/orders')}
                    className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    <svg className="h-10 w-10 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span className="text-base font-medium text-gray-700">View Orders</span>
                  </button>
                </div>
              </div>

              {/* Manage Actions */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Manage & Organize</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button 
                    onClick={() => setShowManageCategoriesModal(true)}
                    className="flex flex-col items-center p-6 border-2 border-solid border-blue-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors bg-blue-50/50"
                  >
                    <svg className="h-10 w-10 text-blue-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    <span className="text-base font-medium text-gray-700">Reorder Categories</span>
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
        </div>
      );
    }

