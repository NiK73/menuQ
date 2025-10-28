import api from '@/lib/api';

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  email?: string;
  phone?: string;
  address?: string;
  description?: string;
  logo?: string;
  theme?: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

class TenantService {
  async getTenant(tenantId: string) {
    const response = await api.get<Tenant>(`/tenants/${tenantId}`);
    return response.data;
  }

  async getCurrentTenant(tenantId: string) {
    const response = await api.get<Tenant>(`/tenants/${tenantId}`);
    return response.data;
  }

  async updateTenant(data: Partial<Tenant>) {
    const response = await api.put<Tenant>('/tenants/current', data);
    return response.data;
  }

  async createTenant(data: Partial<Tenant>) {
    const response = await api.post<Tenant>('/tenants', data);
    return response.data;
  }

  async listTenants(page = 1, limit = 10) {
    const response = await api.get<{ tenants: Tenant[]; total: number }>('/tenants/all', {
      params: { page, limit },
    });
    return response.data;
  }
}

export const tenantService = new TenantService();
export default tenantService;

