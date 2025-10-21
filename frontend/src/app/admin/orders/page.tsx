'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Clock, CheckCircle, X } from 'lucide-react';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  notes?: string;
  menuItem: {
    name: string;
    description?: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  table: {
    name: string;
    location?: string;
  };
  items: OrderItem[];
}

export default function OrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');

  useEffect(() => {
    // Wait for auth to initialize before checking authentication
    if (!isInitialized) return;
    
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchOrders();
    }
  }, [isAuthenticated, isInitialized, router]);

  const fetchOrders = async () => {
    if (!user?.tenantId) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/tenants/${user.tenantId}/orders`);
      const ordersData = Array.isArray(response.data) ? response.data : response.data.orders || [];
      
      // Transform backend response to match frontend interface
      const transformedOrders = ordersData.map((order: any) => ({
        ...order,
        totalAmount: Number(order.totalAmount) || 0, // Convert Decimal to number
        items: (order.orderItems || []).map((item: any) => ({
          ...item,
          price: Number(item.price) || 0, // Convert Decimal to number
        })),
        table: {
          name: order.table?.name || `Table ${order.table?.tableNumber || ''}`,
          location: order.table?.location,
        },
      }));
      
      setOrders(transformedOrders);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    if (!user?.tenantId) return;

    try {
      await api.put(`/tenants/${user.tenantId}/orders/${orderId}/status`, {
        status: newStatus,
      });
      
      toast.success(`Order marked as ${newStatus}`);
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update order');
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return order.status === 'PENDING' || order.status === 'PREPARING' || order.status === 'READY';
    if (filter === 'completed') return order.status === 'COMPLETED';
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'PREPARING':
        return 'bg-purple-100 text-purple-800';
      case 'READY':
        return 'bg-green-100 text-green-800';
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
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
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
              <p className="text-sm text-gray-600 mt-1">
                Manage customer orders
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setFilter('pending')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                filter === 'pending'
                  ? 'text-orange-600 border-b-2 border-orange-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending ({orders?.filter(o => o.status === 'PENDING' || o.status === 'PREPARING' || o.status === 'READY').length || 0})
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                filter === 'completed'
                  ? 'text-orange-600 border-b-2 border-orange-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Completed ({orders?.filter(o => o.status === 'COMPLETED').length || 0})
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                filter === 'all'
                  ? 'text-orange-600 border-b-2 border-orange-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              All Orders ({orders?.length || 0})
            </button>
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600">
              {filter === 'pending' && 'No pending orders at the moment'}
              {filter === 'completed' && 'No completed orders yet'}
              {filter === 'all' && 'No orders have been placed yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow">
                {/* Order Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Order #{order.orderNumber}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {order.table.name}
                        {order.table.location && ` • ${order.table.location}`}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                </div>

                {/* Order Items */}
                <div className="p-6 border-b border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-3">Items:</h4>
                  <div className="space-y-2">
                    {order.items?.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <div className="flex-1">
                          <span className="text-gray-900">
                            {item.quantity}x {item.menuItem?.name || 'Unknown Item'}
                          </span>
                          {item.notes && (
                            <p className="text-gray-500 text-xs italic mt-1">
                              Note: {item.notes}
                            </p>
                          )}
                        </div>
                        <span className="text-gray-700 font-medium">
                          ₹{((item.price || 0) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    )) || <p className="text-sm text-gray-500">No items found</p>}
                  </div>

                  {order.notes && (
                    <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>Special Instructions:</strong> {order.notes}
                      </p>
                    </div>
                  )}
                </div>

                {/* Order Footer */}
                <div className="p-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-lg font-bold text-gray-900">
                        Total: ₹{order.totalAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {(order.status === 'PENDING' || order.status === 'PREPARING' || order.status === 'READY') && (
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'COMPLETED')}
                          className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Mark as Completed
                        </button>
                      )}
                      {order.status === 'COMPLETED' && (
                        <span className="flex items-center gap-2 text-green-600 font-medium">
                          <CheckCircle className="w-5 h-5" />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

