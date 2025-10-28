const prisma = require('../config/database');

class MenuService {
  /**
   * Create menu category
   */
  async createCategory(tenantId, data) {
    const { name, description, position } = data;

    // Check category limit (max 15 categories per tenant)
    const categoryCount = await prisma.menuCategory.count({
      where: { tenantId }
    });

    if (categoryCount >= 15) {
      throw new Error('Maximum 15 categories allowed per restaurant');
    }

    const category = await prisma.menuCategory.create({
      data: {
        tenantId,
        name,
        description,
        position: position || 0,
      },
    });

    return category;
  }

  /**
   * Get all categories for a tenant
   */
  async getCategories(tenantId, includeItems = false) {
    const categories = await prisma.menuCategory.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      orderBy: { position: 'asc' },
      include: includeItems ? {
        items: {
          where: { isActive: true },
          orderBy: { position: 'asc' },
        },
      } : undefined,
    });

    return categories;
  }

  /**
   * Update category
   */
  async updateCategory(categoryId, tenantId, data) {
    const category = await prisma.menuCategory.update({
      where: {
        id: categoryId,
      },
      data: {
        ...data,
      },
    });

    return category;
  }

  /**
   * Delete category
   */
  async deleteCategory(categoryId, tenantId) {
    // First, check if any menu items in this category have been ordered
    const menuItemsWithOrders = await prisma.menuItem.findMany({
      where: {
        categoryId: categoryId,
        orderItems: {
          some: {} // Check if there are any order items
        }
      },
      include: {
        orderItems: {
          take: 1 // Just need to know if any exist
        }
      }
    });

    if (menuItemsWithOrders.length > 0) {
      throw new Error('Cannot delete category because some menu items have been ordered. To maintain order history, please deactivate the category instead.');
    }

    // If no orders exist, we can safely delete the category
    // The menu items will be cascade deleted due to the schema relationship
    await prisma.menuCategory.delete({
      where: { 
        id: categoryId,
        tenantId: tenantId // Ensure tenant ownership
      },
    });
  }

  /**
   * Deactivate category (alternative to deletion when items have been ordered)
   */
  async deactivateCategory(categoryId, tenantId) {
    const category = await prisma.menuCategory.update({
      where: { 
        id: categoryId,
        tenantId: tenantId 
      },
      data: { 
        isActive: false 
      }
    });

    // Also deactivate all menu items in this category
    await prisma.menuItem.updateMany({
      where: { 
        categoryId: categoryId 
      },
      data: { 
        isActive: false,
        isAvailable: false 
      }
    });

    return category;
  }

  /**
   * Create menu item
   */
  async createItem(categoryId, data) {
    const { name, description, price, image, tags, position, isAvailable } = data;

    const item = await prisma.menuItem.create({
      data: {
        categoryId,
        name,
        description,
        price,
        image,
        tags: tags || [],
        position: position || 0,
        isAvailable: isAvailable !== undefined ? isAvailable : true,
      },
    });

    return item;
  }

  /**
   * Get menu items by category
   */
  async getItemsByCategory(categoryId) {
    const items = await prisma.menuItem.findMany({
      where: {
        categoryId,
        isActive: true,
      },
      orderBy: { position: 'asc' },
    });

    return items;
  }

  /**
   * Get single menu item
   */
  async getItemById(itemId) {
    const item = await prisma.menuItem.findUnique({
      where: { id: itemId },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            tenantId: true,
          },
        },
      },
    });

    return item;
  }

  /**
   * Update menu item
   */
  async updateItem(itemId, data) {
    const item = await prisma.menuItem.update({
      where: { id: itemId },
      data: {
        ...data,
      },
    });

    return item;
  }

  /**
   * Delete menu item
   */
  async deleteItem(itemId) {
    await prisma.menuItem.delete({
      where: { id: itemId },
    });
  }

  /**
   * Get full menu for tenant (public view)
   */
  async getFullMenu(tenantId) {
    const categories = await prisma.menuCategory.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      orderBy: { position: 'asc' },
      include: {
        items: {
          where: {
            isActive: true,
            isAvailable: true,
          },
          orderBy: { position: 'asc' },
        },
      },
    });

    return categories;
  }

  /**
   * Search menu items
   */
  async searchItems(tenantId, query) {
    // First get all categories for this tenant
    const categories = await prisma.menuCategory.findMany({
      where: { tenantId },
      select: { id: true },
    });

    const categoryIds = categories.map(c => c.id);

    const items = await prisma.menuItem.findMany({
      where: {
        categoryId: { in: categoryIds },
        isActive: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      take: 20,
    });

    return items;
  }

  /**
   * Reorder categories
   * @param {string} tenantId 
   * @param {Array<{id: string, position: number}>} reorderData 
   */
  async reorderCategories(tenantId, reorderData) {
    // Update positions in a transaction
    const updates = reorderData.map(({ id, position }) =>
      prisma.menuCategory.update({
        where: { id },
        data: { position },
      })
    );

    await prisma.$transaction(updates);

    // Return updated categories
    return this.getCategories(tenantId, false);
  }

  /**
   * Reorder menu items within a category
   * @param {string} categoryId 
   * @param {Array<{id: string, position: number}>} reorderData 
   */
  async reorderItems(categoryId, reorderData) {
    // Update positions in a transaction
    const updates = reorderData.map(({ id, position }) =>
      prisma.menuItem.update({
        where: { id },
        data: { position },
      })
    );

    await prisma.$transaction(updates);

    // Return updated items
    return this.getItemsByCategory(categoryId);
  }
}

module.exports = new MenuService();

