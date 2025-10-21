const prisma = require('../config/database');
const { sanitizeSubdomain } = require('../utils/helpers');

class TenantService {
  /**
   * Create a new tenant
   */
  async createTenant(data) {
    const { name, subdomain, logo, theme } = data;

    const sanitizedSubdomain = sanitizeSubdomain(subdomain);

    const tenant = await prisma.tenant.create({
      data: {
        name,
        subdomain: sanitizedSubdomain,
        logo,
        theme: theme || {
          primaryColor: '#1e40af',
          secondaryColor: '#3b82f6',
          backgroundColor: '#ffffff',
          textColor: '#1f2937',
        },
      },
    });

    return tenant;
  }

  /**
   * Get tenant by ID
   */
  async getTenantById(tenantId) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        _count: {
          select: {
            tables: true,
            menuCategories: true,
            orders: true,
          },
        },
      },
    });

    return tenant;
  }

  /**
   * Get tenant by subdomain
   */
  async getTenantBySubdomain(subdomain) {
    const tenant = await prisma.tenant.findUnique({
      where: { subdomain },
    });

    return tenant;
  }

  /**
   * Update tenant
   */
  async updateTenant(tenantId, data) {
    const { name, logo, theme, isActive, subdomain } = data;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (logo !== undefined) updateData.logo = logo;
    if (theme !== undefined) updateData.theme = theme;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (subdomain !== undefined) updateData.subdomain = sanitizeSubdomain(subdomain);

    const tenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: updateData,
    });

    return tenant;
  }

  /**
   * Delete tenant
   */
  async deleteTenant(tenantId) {
    await prisma.tenant.delete({
      where: { id: tenantId },
    });
  }

  /**
   * List all tenants (for super admin)
   */
  async listTenants(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              tables: true,
              menuCategories: true,
              orders: true,
            },
          },
        },
      }),
      prisma.tenant.count(),
    ]);

    return { tenants, total };
  }
}

module.exports = new TenantService();

