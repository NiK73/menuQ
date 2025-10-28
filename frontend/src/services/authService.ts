import api from '@/lib/api';

export interface User {
  id: string;
  email: string;
  name: string;
  tenantId: string | null;
  role: 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'TENANT_MANAGER' | 'TENANT_STAFF';
  tenant?: Tenant;
}

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  logo?: string;
  theme?: any;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  tenantId: string;
}

class AuthService {
  async login(credentials: LoginCredentials) {
    const response = await api.post('/auth/login', credentials);
    const { user, token } = response.data;
    api.setAuth(token, user.tenantId);
    return { user, token };
  }

  async register(data: RegisterData) {
    const response = await api.post('/auth/register', data);
    const { user, token } = response.data;
    api.setAuth(token, user.tenantId);
    return { user, token };
  }

  async getProfile() {
    const response = await api.get<User>('/auth/profile');
    return response.data;
  }

  async updatePassword(currentPassword: string, newPassword: string) {
    const response = await api.put('/auth/password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  }

  async updatePasswordSuperAdmin(currentPassword: string, newPassword: string) {
    const response = await api.put('/auth/super-admin/password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  }

  logout() {
    api.clearAuth();
  }
}

export const authService = new AuthService();
export default authService;

