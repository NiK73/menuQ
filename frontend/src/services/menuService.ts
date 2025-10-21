import api from '@/lib/api';

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  tags?: string[];
  position: number;
  isAvailable: boolean;
  categoryId: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  position: number;
  items?: MenuItem[];
}

class MenuService {
  async getFullMenu(tenantId: string) {
    const response = await api.get<MenuCategory[]>('/menu/full', {
      headers: { 'x-tenant-id': tenantId },
    });
    return response.data;
  }

  async getCategories(tenantId: string, includeItems = false) {
    const response = await api.get<MenuCategory[]>('/menu/categories', {
      headers: { 'x-tenant-id': tenantId },
      params: { includeItems },
    });
    return response.data;
  }

  async searchItems(tenantId: string, query: string) {
    const response = await api.get<MenuItem[]>('/menu/search', {
      headers: { 'x-tenant-id': tenantId },
      params: { q: query },
    });
    return response.data;
  }

  async createCategory(data: Partial<MenuCategory>) {
    const response = await api.post<MenuCategory>('/menu/categories', data);
    return response.data;
  }

  async updateCategory(categoryId: string, data: Partial<MenuCategory>) {
    const response = await api.put<MenuCategory>(`/menu/categories/${categoryId}`, data);
    return response.data;
  }

  async deleteCategory(categoryId: string) {
    await api.delete(`/menu/categories/${categoryId}`);
  }

  async createItem(categoryId: string, data: Partial<MenuItem>) {
    const response = await api.post<MenuItem>(`/menu/categories/${categoryId}/items`, data);
    return response.data;
  }

  async updateItem(itemId: string, data: Partial<MenuItem>) {
    const response = await api.put<MenuItem>(`/menu/items/${itemId}`, data);
    return response.data;
  }

  async deleteItem(itemId: string) {
    await api.delete(`/menu/items/${itemId}`);
  }
}

export const menuService = new MenuService();
export default menuService;

