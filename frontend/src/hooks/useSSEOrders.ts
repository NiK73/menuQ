'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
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

interface UseSSEOrdersOptions {
  tenantId: string;
  enabled?: boolean;
  onNewOrder?: (order: Order) => void;
  onOrderUpdate?: (order: Order) => void;
}

export function useSSEOrders({
  tenantId,
  enabled = true,
  onNewOrder,
  onOrderUpdate,
}: UseSSEOrdersOptions) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // Refs to avoid dependency issues
  const eventSourceRef = useRef<EventSource | null>(null);
  const onNewOrderRef = useRef(onNewOrder);
  const onOrderUpdateRef = useRef(onOrderUpdate);
  const enabledRef = useRef(enabled);
  const tenantIdRef = useRef(tenantId);
  
  // Update refs when props change
  useEffect(() => {
    onNewOrderRef.current = onNewOrder;
    onOrderUpdateRef.current = onOrderUpdate;
    enabledRef.current = enabled;
    tenantIdRef.current = tenantId;
  }, [onNewOrder, onOrderUpdate, enabled, tenantId]);

  // Connect to SSE stream
  const connect = useCallback(() => {
    const currentTenantId = tenantIdRef.current;
    const currentEnabled = enabledRef.current;
    
    if (!currentTenantId || !currentEnabled || eventSourceRef.current) return;

    try {
      setLoading(true);
      setError(null);

      // Create EventSource connection
      const eventSource = new EventSource(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/sse/orders?tenantId=${currentTenantId}`,
        { withCredentials: true }
      );

      eventSourceRef.current = eventSource;

      // Handle connection open
      eventSource.onopen = () => {
        console.log('SSE connection opened');
        setIsConnected(true);
        setError(null);
      };

      // Handle messages
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'connected':
              console.log('SSE connected at:', new Date(data.timestamp));
              break;
              
            case 'heartbeat':
              // Keep connection alive
              break;
              
            case 'orders_update':
              setOrders(data.orders);
              setLoading(false);
              break;
              
            case 'new_order':
              // Add new order to existing orders
              setOrders(prev => [data.order, ...prev]);
              
              // Trigger callbacks and notifications
              if (onNewOrderRef.current) {
                onNewOrderRef.current(data.order);
              }
              
              // Play notification sound
              playNewOrderSound();
              
              // Show browser notification
              showNewOrderNotification(data.order.orderNumber, data.order.table.name);
              
              // Show toast notification
              toast.success(`New order #${data.order.orderNumber} from ${data.order.table.name}`, {
                duration: 5000,
                icon: '🔔',
              });
              break;
              
            case 'order_update':
              // Update existing order
              setOrders(prev => prev.map(order => 
                order.id === data.order.id ? data.order : order
              ));
              
              // Trigger callback
              if (onOrderUpdateRef.current) {
                onOrderUpdateRef.current(data.order);
              }
              
              // Show toast notification for status updates
              toast.success(`Order #${data.order.orderNumber} status updated to ${data.order.status}`, {
                duration: 3000,
                icon: '📋',
              });
              break;
              
            case 'error':
              console.error('SSE error:', data.message);
              setError(data.message);
              break;
              
            default:
              console.log('Unknown SSE message type:', data.type);
          }
        } catch (err) {
          console.error('Error parsing SSE message:', err);
        }
      };

      // Handle errors
      eventSource.onerror = (event) => {
        console.error('SSE error:', event);
        setIsConnected(false);
        setError('Connection lost. Attempting to reconnect...');
        
        // EventSource will automatically attempt to reconnect
        // We don't need to manually reconnect
      };

    } catch (err: any) {
      console.error('Error creating SSE connection:', err);
      setError(err.message || 'Failed to connect');
      setLoading(false);
    }
  }, []);

  // Disconnect from SSE stream
  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setIsConnected(false);
  }, []);

  // Manual refresh (for compatibility with polling interface)
  const refresh = useCallback(() => {
    disconnect();
    setTimeout(connect, 100); // Small delay to ensure clean reconnection
  }, [connect, disconnect]);

  // Handle visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, keep connection but reduce activity
        console.log('Page hidden, SSE connection maintained');
      } else {
        // Page is visible, ensure connection is active
        if (enabledRef.current && tenantIdRef.current && !eventSourceRef.current) {
          connect();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [connect]);

  // Main effect to connect/disconnect
  useEffect(() => {
    if (enabled && tenantId) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, tenantId, connect, disconnect]);

  // Get filtered orders
  const getPendingOrders = useCallback(() => {
    return orders.filter(order => 
      order.status === 'PENDING' || 
      order.status === 'PREPARING' || 
      order.status === 'READY'
    );
  }, [orders]);

  const getCompletedOrders = useCallback(() => {
    return orders.filter(order => order.status === 'COMPLETED');
  }, [orders]);

  return {
    orders,
    loading,
    error,
    isConnected,
    refresh,
    connect,
    disconnect,
    getPendingOrders,
    getCompletedOrders,
  };
}