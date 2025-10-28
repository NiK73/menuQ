import api from '@/lib/api';

export interface SuperAdminUser {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN';
}

export interface TenantOnboarding {
  name: string;
  subdomain: string;
  email: string;
  phone?: string;
  address?: string;
  description?: string;
  logo?: string;
  adminUser: {
    name: string;
    email: string;
    password: string;
  };
  theme?: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
  };
}

export interface TenantListItem {
  id: string;
  name: string;
  subdomain: string;
  email: string;
  isActive: boolean;
  userCount: number;
  orderCount: number;
  createdAt: string;
  lastActivity: string;
}

export interface SystemStats {
  totalTenants: number;
  activeTenants: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  ordersToday: number;
  revenueToday: number;
}

class SuperAdminService {
  // Authentication
  async login(email: string, password: string, secretKey: string) {
    const response = await api.post('/auth/super-admin/login', { 
      email, 
      password, 
      secretKey 
    });
    const { user, token } = response.data;
    api.setAuth(token, null); // No tenant for super admin
    return { user, token };
  }

  async setup(email: string, password: string, name: string, secretKey: string) {
    const response = await api.post('/setup/super-admin', {
      email,
      password,
      name,
      secretKey,
    });
    return response.data;
  }

  async updatePassword(currentPassword: string, newPassword: string, secretKey: string) {
    const response = await api.put('/auth/super-admin/password', {
      currentPassword,
      newPassword,
      secretKey,
    });
    return response.data;
  }

  async updateProfile(data: { name: string; email: string }, secretKey: string) {
    const response = await api.put('/auth/super-admin/profile', {
      ...data,
      secretKey,
    });
    return response.data;
  }

  // Tenant Management
  async createTenant(data: TenantOnboarding) {
    const response = await api.post('/super-admin/tenants', data);
    return response.data;
  }

  async getTenants(params?: {
    page?: number;
    limit?: number;
    status?: 'active' | 'inactive' | 'all';
    search?: string;
  }) {
    const response = await api.get('/super-admin/tenants', { params });
    return response.data;
  }

  async getTenant(tenantId: string) {
    const response = await api.get(`/super-admin/tenants/${tenantId}`);
    return response.data;
  }

  async updateTenant(tenantId: string, data: Partial<TenantOnboarding>) {
    const response = await api.put(`/super-admin/tenants/${tenantId}`, data);
    return response.data;
  }

  async updateTenantStatus(tenantId: string, isActive: boolean, reason?: string) {
    const response = await api.put(`/super-admin/tenants/${tenantId}/status`, {
      isActive,
      reason,
    });
    return response.data;
  }

  async deleteTenant(tenantId: string, reason: string) {
    const response = await api.delete(`/super-admin/tenants/${tenantId}`, {
      data: { reason, confirmDeletion: true },
    });
    return response.data;
  }

  // User Management
  async getUsers(params?: {
    page?: number;
    limit?: number;
    tenantId?: string;
    role?: string;
  }) {
    const response = await api.get('/super-admin/users', { params });
    return response.data;
  }

  async createUser(data: {
    tenantId: string;
    name: string;
    email: string;
    role: string;
    password: string;
    sendWelcomeEmail?: boolean;
  }) {
    const response = await api.post('/super-admin/users', data);
    return response.data;
  }

  async updateUser(userId: string, data: {
    name?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
  }) {
    const response = await api.put(`/super-admin/users/${userId}`, data);
    return response.data;
  }

  async resetUserPassword(userId: string, data: {
    newPassword: string;
    forcePasswordChange?: boolean;
    sendEmail?: boolean;
  }) {
    const response = await api.post(`/super-admin/users/${userId}/reset-password`, data);
    return response.data;
  }

  async deactivateUser(userId: string, reason: string) {
    const response = await api.put(`/super-admin/users/${userId}/deactivate`, { reason });
    return response.data;
  }

  // Analytics
  async getSystemStats() {
    const response = await api.get('/super-admin/analytics/overview');
    return response.data;
  }

  async getTenantAnalytics(params?: {
    period?: string;
    sortBy?: string;
  }) {
    const response = await api.get('/super-admin/analytics/tenants', { params });
    return response.data;
  }

  async getSystemHealth() {
    const response = await api.get('/super-admin/system/health');
    return response.data;
  }

  // System Configuration
  async updateSystemSettings(settings: {
    maintenanceMode?: boolean;
    allowNewRegistrations?: boolean;
    maxTenantsPerPlan?: number;
    systemNotifications?: {
      email?: string;
      slack?: string;
    };
  }) {
    const response = await api.put('/super-admin/system/settings', settings);
    return response.data;
  }

  async setMaintenanceMode(enabled: boolean, message?: string, estimatedDuration?: string) {
    const response = await api.put('/super-admin/system/maintenance', {
      enabled,
      message,
      estimatedDuration,
    });
    return response.data;
  }
}

export const superAdminService = new SuperAdminService();
export default superAdminService;