const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class BannerService {
  /**
   * Get all banners for a tenant
   */
  async getBanners(tenantId) {
    return await prisma.banner.findMany({
      where: { 
        tenantId,
        isActive: true 
      },
      orderBy: { position: 'asc' }
    });
  }

  /**
   * Get all banners for admin (including inactive)
   */
  async getAllBanners(tenantId) {
    return await prisma.banner.findMany({
      where: { tenantId },
      orderBy: { position: 'asc' }
    });
  }

  /**
   * Create banner
   */
  async createBanner(tenantId, data) {
    const { title, image, link } = data;

    // Check banner limit (max 5 banners per tenant)
    const bannerCount = await prisma.banner.count({
      where: { tenantId }
    });

    if (bannerCount >= 5) {
      throw new Error('Maximum 5 banners allowed per restaurant');
    }

    // Get next position
    const lastBanner = await prisma.banner.findFirst({
      where: { tenantId },
      orderBy: { position: 'desc' }
    });

    const position = lastBanner ? lastBanner.position + 1 : 0;

    return await prisma.banner.create({
      data: {
        tenantId,
        title,
        image,
        link,
        position
      }
    });
  }

  /**
   * Update banner
   */
  async updateBanner(bannerId, tenantId, data) {
    const { title, image, link, isActive } = data;

    return await prisma.banner.update({
      where: { 
        id: bannerId,
        tenantId // Ensure tenant ownership
      },
      data: {
        title,
        image,
        link,
        isActive
      }
    });
  }

  /**
   * Delete banner
   */
  async deleteBanner(bannerId, tenantId) {
    await prisma.banner.delete({
      where: { 
        id: bannerId,
        tenantId // Ensure tenant ownership
      }
    });
  }

  /**
   * Reorder banners
   */
  async reorderBanners(tenantId, reorderData) {
    const updatePromises = reorderData.map(({ id, position }) =>
      prisma.banner.update({
        where: { 
          id,
          tenantId // Ensure tenant ownership
        },
        data: { position }
      })
    );

    await Promise.all(updatePromises);
  }
}

module.exports = new BannerService();