import api from '@/lib/api';

export interface Table {
  id: string;
  tenantId: string;
  tableNumber: string;
  qrCodeUrl?: string;
  isActive: boolean;
  tenant?: any;
  createdAt: string;
  updatedAt: string;
}

class TableService {
  async getTable(tenantId: string, tableId: string) {
    const response = await api.get<Table>(`/tables/${tableId}`, {
      headers: { 'x-tenant-id': tenantId },
    });
    return response.data;
  }

  async getTables() {
    const response = await api.get<Table[]>('/tables');
    return response.data;
  }

  async createTable(data: { tableNumber: string }) {
    const response = await api.post<Table>('/tables', data);
    return response.data;
  }

  async updateTable(tableId: string, data: Partial<Table>) {
    const response = await api.put<Table>(`/tables/${tableId}`, data);
    return response.data;
  }

  async deleteTable(tableId: string) {
    await api.delete(`/tables/${tableId}`);
  }

  async regenerateQR(tableId: string) {
    const response = await api.post<Table>(`/tables/${tableId}/regenerate-qr`);
    return response.data;
  }

  async bulkCreateTables(count: number) {
    const response = await api.post<Table[]>('/tables/bulk', { count });
    return response.data;
  }
}

export const tableService = new TableService();
export default tableService;

