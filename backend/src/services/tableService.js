const prisma = require('../config/database');
const { generateAndUploadQR, generateQRDataURL } = require('../utils/qrGenerator');

class TableService {
  /**
   * Create a new table
   */
  async createTable(tenantId, data) {
    const { name, tableNumber, capacity, location } = data;
    
    // Generate tableNumber from name if not provided
    const finalTableNumber = tableNumber || name || `Table-${Date.now()}`;

    const table = await prisma.table.create({
      data: {
        tenantId,
        name: name || finalTableNumber,
        tableNumber: finalTableNumber,
        capacity,
        location,
      },
    });

    // Generate QR code URL pointing to restaurant landing page
    const menuUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/restaurant/${tenantId}/${table.id}`;

    // Try to upload to S3, fallback to data URL
    let qrCodeUrl;
    try {
      if (process.env.S3_BUCKET_NAME) {
        qrCodeUrl = await generateAndUploadQR(menuUrl, tenantId, table.id);
      } else {
        qrCodeUrl = await generateQRDataURL(menuUrl);
      }
    } catch (error) {
      console.error('QR generation failed:', error);
      qrCodeUrl = null;
    }

    // Update table with QR code URL
    const updatedTable = await prisma.table.update({
      where: { id: table.id },
      data: { qrCodeUrl },
    });

    return updatedTable;
  }

  /**
   * Get all tables for a tenant
   */
  async getTables(tenantId) {
    const tables = await prisma.table.findMany({
      where: { tenantId },
      orderBy: { tableNumber: 'asc' },
      include: {
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    return tables;
  }

  /**
   * Get table by ID
   */
  async getTableById(tableId) {
    const table = await prisma.table.findUnique({
      where: { id: tableId },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            subdomain: true,
            logo: true,
            theme: true,
          },
        },
      },
    });

    return table;
  }

  /**
   * Update table
   */
  async updateTable(tableId, data) {
    const table = await prisma.table.update({
      where: { id: tableId },
      data: {
        ...data,
      },
    });

    return table;
  }

  /**
   * Delete table
   */
  async deleteTable(tableId) {
    await prisma.table.delete({
      where: { id: tableId },
    });
  }

  /**
   * Regenerate QR code for table
   */
  async regenerateQR(tableId) {
    const table = await prisma.table.findUnique({
      where: { id: tableId },
    });

    if (!table) {
      throw new Error('Table not found');
    }

    const menuUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/menu/${table.tenantId}/${table.id}`;

    let qrCodeUrl;
    try {
      if (process.env.S3_BUCKET_NAME) {
        qrCodeUrl = await generateAndUploadQR(menuUrl, table.tenantId, table.id);
      } else {
        qrCodeUrl = await generateQRDataURL(menuUrl);
      }
    } catch (error) {
      console.error('QR generation failed:', error);
      throw new Error('Failed to regenerate QR code');
    }

    const updatedTable = await prisma.table.update({
      where: { id: tableId },
      data: { qrCodeUrl },
    });

    return updatedTable;
  }

  /**
   * Bulk create tables
   */
  async bulkCreateTables(tenantId, count) {
    const tables = [];

    for (let i = 1; i <= count; i++) {
      const table = await this.createTable(tenantId, {
        tableNumber: i.toString(),
      });
      tables.push(table);
    }

    return tables;
  }
}

module.exports = new TableService();

