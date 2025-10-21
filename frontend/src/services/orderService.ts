import api from '@/lib/api';

export interface OrderItem {
  menuItemId: string;
  quantity: number;
  notes?: string;
  menuItem?: any;
  price?: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  tenantId: string;
  tableId: string;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
  totalAmount: number;
  notes?: string;
  orderItems: OrderItem[];
  table?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderData {
  tableId: string;
  items: OrderItem[];
  notes?: string;
}

class OrderService {
  async createOrder(tenantId: string, data: CreateOrderData) {
    const response = await api.post<Order>(`/tenants/${tenantId}/orders`, data);
    return response.data;
  }

  async getOrder(tenantId: string, orderId: string) {
    const response = await api.get<Order>(`/tenants/${tenantId}/orders/${orderId}`);
    return response.data;
  }

  async getOrders(tenantId: string, filters?: {
    status?: string;
    tableId?: string;
    page?: number;
    limit?: number;
  }) {
    const response = await api.get<{ orders: Order[]; total: number }>(`/tenants/${tenantId}/orders`, {
      params: filters,
    });
    return response.data;
  }

  async updateOrderStatus(tenantId: string, orderId: string, status: Order['status']) {
    const response = await api.put<Order>(`/tenants/${tenantId}/orders/${orderId}/status`, { status });
    return response.data;
  }

  async updatePaymentStatus(
    tenantId: string,
    orderId: string,
    paymentStatus: Order['paymentStatus'],
    paymentMethod?: string
  ) {
    const response = await api.put<Order>(
      `/tenants/${tenantId}/orders/${orderId}/payment`,
      { paymentStatus, paymentMethod }
    );
    return response.data;
  }

  async cancelOrder(tenantId: string, orderId: string) {
    const response = await api.delete<Order>(`/tenants/${tenantId}/orders/${orderId}`);
    return response.data;
  }

  async getOrderStats(tenantId: string, dateFrom?: string, dateTo?: string) {
    const response = await api.get(`/tenants/${tenantId}/orders/stats/overview`, {
      params: { dateFrom, dateTo },
    });
    return response.data;
  }
}

export const orderService = new OrderService();
export default orderService;

