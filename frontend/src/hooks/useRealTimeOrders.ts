'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { playNewOrderSound, showNewOrderNotification } from '@/utils/notifications';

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
  items: any[];
}

interface UseRealTimeOrdersOptions {
  tenantId: string;
  enabled?: boolean;
  pollingInterval?: number;
  onNewOrder?: (order: Order) => void;
  onOrderUpdate?: (order: Order) => void;
}

export function useRealTimeOrders({
  tenantId,
  enabled = true,
  pollingInterval = 10000, // 10 seconds default
  onNewOrder,
  onOrderUpdate,
}: UseRealTimeOrdersOptions) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // Refs to track state and avoid dependency issues
  const previousOrdersRef = useRef<Order[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isActiveRef = useRef(true);
  const enabledRef = useRef(enabled);
  const tenantIdRef = useRef(tenantId);
  const pollingIntervalRef = useRef(pollingInterval);
  
  // Update refs when props change
  useEffect(() => {
    enabledRef.current = enabled;
    tenantIdRef.current = tenantId;
    pollingIntervalRef.current = pollingInterval;
  }, [enabled, tenantId, pollingInterval]);

  // Store callbacks in refs to avoid dependency issues
  const onNewOrderRef = useRef(onNewOrder);
  const onOrderUpdateRef = useRef(onOrderUpdate);
  
  useEffect(() => {
    onNewOrderRef.current = onNewOrder;
    onOrderUpdateRef.current = onOrderUpdate;
  }, [onNewOrder, onOrderUpdate]);

  // Transform backend response to match frontend interface
  const transformOrders = useCallback((ordersData: any[]): Order[] => {
    return ordersData.map((order: any) => ({
      ...order,
      totalAmount: Number(order.totalAmount) || 0,
      items: (order.orderItems || []).map((item: any) => ({
        ...item,
        price: Number(item.price) || 0,
      })),
      table: {
        name: order.table?.name || `Table ${order.table?.tableNumber || ''}`,
        location: order.table?.location,
      },
    }));
  }, []);

  // Fetch orders from API - using refs to avoid dependency issues
  const fetchOrders = useCallback(async (showLoading = false) => {
    const currentTenantId = tenantIdRef.current;
    const currentEnabled = enabledRef.current;
    
    if (!currentTenantId || !currentEnabled) return;

    try {
      if (showLoading) setLoading(true);
      
      const response = await api.get(`/tenants/${currentTenantId}/orders`);
      const ordersData = Array.isArray(response.data) ? response.data : response.data.orders || [];
      const transformedOrders = transformOrders(ordersData);
      
      // Check for new orders and updates
      const previousOrders = previousOrdersRef.current;
      
      if (previousOrders.length > 0) {
        // Check for new orders
        const newOrders = transformedOrders.filter(
          order => !previousOrders.find(prev => prev.id === order.id)
        );
        
        // Check for updated orders
        const updatedOrders = transformedOrders.filter(order => {
          const prevOrder = previousOrders.find(prev => prev.id === order.id);
          return prevOrder && (
            prevOrder.status !== order.status ||
            prevOrder.totalAmount !== order.totalAmount ||
            JSON.stringify(prevOrder.items) !== JSON.stringify(order.items)
          );
        });

        // Trigger callbacks for new orders
        newOrders.forEach(order => {
          if (onNewOrderRef.current) {
            onNewOrderRef.current(order);
          }
          
          // Play notification sound
          playNewOrderSound();
          
          // Show browser notification
          showNewOrderNotification(order.orderNumber, order.table.name);
          
          // Show toast notification for new orders
          toast.success(`New order #${order.orderNumber} from ${order.table.name}`, {
            duration: 5000,
            icon: '🔔',
          });
        });

        // Trigger callbacks for updated orders
        updatedOrders.forEach(order => {
          if (onOrderUpdateRef.current) {
            onOrderUpdateRef.current(order);
          }
          // Silent status updates - no toast notifications for status changes
        });
      }

      setOrders(transformedOrders);
      previousOrdersRef.current = transformedOrders;
      setError(null);
      setIsConnected(true);
      
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setError(err.message || 'Failed to fetch orders');
      setIsConnected(false);
      
      if (showLoading) {
        toast.error('Failed to load orders');
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [transformOrders]);

  // Start polling - stable function
  const startPolling = useCallback(() => {
    if (intervalRef.current) return; // Already polling

    // Initial fetch
    fetchOrders(true);

    // Set up polling interval
    intervalRef.current = setInterval(() => {
      if (isActiveRef.current && enabledRef.current) {
        fetchOrders(false);
      }
    }, pollingIntervalRef.current);

    setIsConnected(true);
  }, [fetchOrders]);

  // Stop polling - stable function
  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsConnected(false);
  }, []);

  // Manual refresh
  const refresh = useCallback(() => {
    fetchOrders(true);
  }, [fetchOrders]);

  // Handle visibility change (pause when tab is not active)
  useEffect(() => {
    const handleVisibilityChange = () => {
      isActiveRef.current = !document.hidden;
      
      if (document.hidden) {
        // Tab is hidden, stop polling to save resources
        stopPolling();
      } else {
        // Tab is visible, resume polling if enabled
        if (enabledRef.current && tenantIdRef.current) {
          startPolling();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [startPolling, stopPolling]);

  // Main effect to start/stop polling - only depends on stable functions
  useEffect(() => {
    if (enabled && tenantId) {
      startPolling();
    } else {
      stopPolling();
    }

    return () => {
      stopPolling();
      isActiveRef.current = false;
    };
  }, [enabled, tenantId]); // Only these two dependencies

  // Get filtered orders
  const getPendingOrders = useCallback(() => {
    return orders.filter(order => order.status === 'PENDING');
  }, [orders]);

  const getCompletedOrders = useCallback(() => {
    return orders.filter(order => order.status === 'COMPLETED');
  }, [orders]);

  const getOrdersByStatus = useCallback((status: string) => {
    return orders.filter(order => order.status === status);
  }, [orders]);

  return {
    orders,
    loading,
    error,
    isConnected,
    refresh,
    startPolling,
    stopPolling,
    getPendingOrders,
    getCompletedOrders,
    getOrdersByStatus,
  };
}