const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class TenantService {
  /**
   * Get tenant by ID
   */
  async getTenant(tenantId) {
    return await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        subdomain: true,
        email: true,
        phone: true,
        address: true,
        description: true,
        logo: true,
        theme: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      }
    });
  }

  /**
   * Update tenant settings
   */
  async updateTenant(tenantId, data) {
    const { name, email, phone, address, description, logo } = data;

    return await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        ...(name && { name }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
        ...(description !== undefined && { description }),
        ...(logo !== undefined && { logo }),
      },
      select: {
        id: true,
        name: true,
        subdomain: true,
        email: true,
        phone: true,
        address: true,
        description: true,
        logo: true,
        theme: true,
        isActive: true,
        updatedAt: true,
      }
    });
  }

  /**
   * Update tenant theme
   */
  async updateTenantTheme(tenantId, theme) {
    return await prisma.tenant.update({
      where: { id: tenantId },
      data: { theme },
      select: {
        id: true,
        theme: true,
        updatedAt: true,
      }
    });
  }
}

module.exports = new TenantService();