'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useRealTimeOrders } from '@/hooks/useRealTimeOrders';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import ConnectionStatus from '@/components/admin/ConnectionStatus';
import { ArrowLeft, Clock, CheckCircle, XCircle, RefreshCw, ChefHat } from 'lucide-react';

// Use the Order type from the hook but extend it for our needs
interface OrderDetails {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  table: {
    name: string;
    tableNumber?: string;
    location?: string;
  };
  items?: any[];
  orderItems?: Array<{
    id: string;
    quantity: number;
    price: number;
    notes?: string;
    menuItem: {
      name: string;
    };
  }>;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PREPARING: 'bg-blue-100 text-blue-800',
  READY: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  PREPARING: 'Preparing',
  READY: 'Ready',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized } = useAuthStore();
  const [selectedOrder, setSelectedOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'PREPARING' | 'READY'>('PENDING');

  // Real-time orders hook
  const {
    orders,
    isConnected,
    refresh: refreshOrders,
    getPendingOrders,
    getOrdersByStatus
  } = useRealTimeOrders({
    tenantId: user?.tenantId || '',
    enabled: isAuthenticated && !!user?.tenantId,
    pollingInterval: 5000, // 5 seconds for orders page
    onNewOrder: (order) => {
      toast.success(`New order #${order.orderNumber} received!`);
    },
    onOrderUpdate: () => {
      // Silent update - no toast notification for status changes
    },
  });

  useEffect(() => {
    if (!isInitialized) return;

    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isInitialized, router]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      setLoading(true);
      await api.put(`/tenants/${user?.tenantId}/orders/${orderId}/status`, {
        status: newStatus
      });

      refreshOrders();

      // Auto-switch to the appropriate tab after status update
      if (newStatus === 'PREPARING') {
        setActiveTab('PREPARING');
      } else if (newStatus === 'READY') {
        setActiveTab('READY');
      }

      // Close modal if order was completed
      if (newStatus === 'COMPLETED' && selectedOrder?.id === orderId) {
        setSelectedOrder(null);
      }
    } catch (error: any) {
      console.error('Error updating order status:', error);
      toast.error(error.response?.data?.error || 'Failed to update order status');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (!isInitialized || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  const pendingOrders = getPendingOrders();
  const preparingOrders = getOrdersByStatus('PREPARING');
  const readyOrders = getOrdersByStatus('READY');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Orders</h1>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  {orders.length} total orders • {pendingOrders.length} pending
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <ConnectionStatus
                isConnected={isConnected}
                onRefresh={refreshOrders}
              />
              <button
                onClick={refreshOrders}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-4 sm:py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('PENDING')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'PENDING'
                  ? 'border-yellow-500 text-yellow-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Pending ({pendingOrders.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('PREPARING')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'PREPARING'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center gap-2">
                  <ChefHat className="w-4 h-4" />
                  Preparing ({preparingOrders.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('READY')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'READY'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Ready ({readyOrders.length})
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-4">
          {/* Pending Orders Tab */}
          {activeTab === 'PENDING' && (
            <div className="space-y-3">
              {pendingOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-400 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedOrder(order as OrderDetails)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-base">#{order.orderNumber}</h3>
                      <p className="text-sm text-gray-600 truncate">{order.table.name}</p>
                    </div>
                    <div className="text-right ml-2">
                      <p className="font-semibold text-gray-900 text-base">₹{Number(order.totalAmount).toFixed(2)}</p>
                      <p className="text-xs text-gray-500">{formatTime(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-600">
                      {((order as OrderDetails).orderItems || (order as OrderDetails).items || []).length} item{((order as OrderDetails).orderItems || (order as OrderDetails).items || []).length !== 1 ? 's' : ''}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateOrderStatus(order.id, 'PREPARING');
                      }}
                      disabled={loading}
                      className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
                    >
                      Start Preparing
                    </button>
                  </div>
                </div>
              ))}
              {pendingOrders.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Clock className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">No pending orders</p>
                  <p className="text-sm">New orders will appear here</p>
                </div>
              )}
            </div>
          )}

          {/* Preparing Orders Tab */}
          {activeTab === 'PREPARING' && (
            <div className="space-y-3">
              {preparingOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-400 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedOrder(order as OrderDetails)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-base">#{order.orderNumber}</h3>
                      <p className="text-sm text-gray-600 truncate">{order.table.name}</p>
                    </div>
                    <div className="text-right ml-2">
                      <p className="font-semibold text-gray-900 text-base">₹{Number(order.totalAmount).toFixed(2)}</p>
                      <p className="text-xs text-gray-500">{formatTime(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-600">
                      {((order as OrderDetails).orderItems || (order as OrderDetails).items || []).length} item{((order as OrderDetails).orderItems || (order as OrderDetails).items || []).length !== 1 ? 's' : ''}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateOrderStatus(order.id, 'READY');
                      }}
                      disabled={loading}
                      className="px-4 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition-colors disabled:opacity-50"
                    >
                      Mark Ready
                    </button>
                  </div>
                </div>
              ))}
              {preparingOrders.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <ChefHat className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">No orders being prepared</p>
                  <p className="text-sm">Orders being prepared will appear here</p>
                </div>
              )}
            </div>
          )}

          {/* Ready Orders Tab */}
          {activeTab === 'READY' && (
            <div className="space-y-3">
              {readyOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-lg shadow p-4 border-l-4 border-green-400 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedOrder(order as OrderDetails)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-base">#{order.orderNumber}</h3>
                      <p className="text-sm text-gray-600 truncate">{order.table.name}</p>
                    </div>
                    <div className="text-right ml-2">
                      <p className="font-semibold text-gray-900 text-base">₹{Number(order.totalAmount).toFixed(2)}</p>
                      <p className="text-xs text-gray-500">{formatTime(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-600">
                      {((order as OrderDetails).orderItems || (order as OrderDetails).items || []).length} item{((order as OrderDetails).orderItems || (order as OrderDetails).items || []).length !== 1 ? 's' : ''}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateOrderStatus(order.id, 'COMPLETED');
                      }}
                      disabled={loading}
                      className="px-4 py-2 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors disabled:opacity-50"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              ))}
              {readyOrders.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">No orders ready</p>
                  <p className="text-sm">Ready orders will appear here</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                    Order #{selectedOrder.orderNumber}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                    {selectedOrder.table.name} • {formatDate(selectedOrder.createdAt)} at {formatTime(selectedOrder.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${STATUS_COLORS[selectedOrder.status] || 'bg-gray-100 text-gray-800'}`}>
                    {STATUS_LABELS[selectedOrder.status] || selectedOrder.status}
                  </span>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <XCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Order Items</h3>
              <div className="space-y-3">
                {(selectedOrder.orderItems || selectedOrder.items || []).map((item, index) => (
                  <div key={item.id || index} className="flex justify-between items-start p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.menuItem?.name || item.name || 'Unknown Item'}</h4>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity || 1}</p>
                      {item.notes && (
                        <p className="text-sm text-orange-600 mt-1">Note: {item.notes}</p>
                      )}
                    </div>
                    <p className="font-semibold text-gray-900">₹{Number(item.price || 0).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              {selectedOrder.notes && (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Order Notes</h3>
                  <p className="text-sm text-gray-600 p-3 bg-yellow-50 rounded-lg">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              <div className="mt-6 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-gray-900">
                    ₹{Number(selectedOrder.totalAmount).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Status Update Buttons */}
              <div className="mt-6 flex gap-3">
                {selectedOrder.status === 'PENDING' && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'PREPARING')}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                  >
                    Start Preparing
                  </button>
                )}
                {selectedOrder.status === 'PREPARING' && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'READY')}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                  >
                    Mark Ready
                  </button>
                )}
                {selectedOrder.status === 'READY' && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'COMPLETED')}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
                  >
                    Complete Order
                  </button>
                )}
                {(selectedOrder.status === 'PENDING' || selectedOrder.status === 'PREPARING') && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'CANCELLED')}
                    disabled={loading}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}