const menuService = require('../services/menuService');
const Joi = require('joi');

// Validation schemas
const createCategorySchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow('').optional(),
  image: Joi.string().uri().allow('').optional(),
  position: Joi.number().integer().optional(),
});

const updateCategorySchema = Joi.object({
  name: Joi.string().optional(),
  description: Joi.string().allow('').optional(),
  image: Joi.string().uri().allow('').optional(),
  position: Joi.number().integer().optional(),
  isActive: Joi.boolean().optional(),
});

const createItemSchema = Joi.object({
  categoryId: Joi.string().optional(), // Allow categoryId in body
  name: Joi.string().required(),
  description: Joi.string().allow('').optional(), // Allow empty string
  price: Joi.number().positive().required(),
  image: Joi.string().uri().allow('').optional(), // Allow empty string
  tags: Joi.array().items(Joi.string()).optional(),
  position: Joi.number().integer().optional(),
  isAvailable: Joi.boolean().optional(),
  isVegetarian: Joi.boolean().optional(),
});

const updateItemSchema = Joi.object({
  name: Joi.string().optional(),
  description: Joi.string().allow('').optional(), // Allow empty string
  price: Joi.number().positive().optional(),
  image: Joi.string().uri().allow('').optional(), // Allow empty string
  tags: Joi.array().items(Joi.string()).optional(),
  position: Joi.number().integer().optional(),
  isAvailable: Joi.boolean().optional(),
  isVegetarian: Joi.boolean().optional(),
});

class MenuController {
  /**
   * Create menu category
   */
  async createCategory(req, res, next) {
    try {
      const { error } = createCategorySchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const category = await menuService.createCategory(req.tenant.id, req.body);
      res.status(201).json(category);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all categories
   */
  async getCategories(req, res, next) {
    try {
      const { includeItems } = req.query;
      const categories = await menuService.getCategories(
        req.tenant.id,
        includeItems === 'true'
      );
      res.json(categories);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update category
   */
  async updateCategory(req, res, next) {
    try {
      const { error } = updateCategorySchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const { categoryId } = req.params;
      const category = await menuService.updateCategory(categoryId, req.tenant.id, req.body);
      res.json(category);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete category
   */
  async deleteCategory(req, res, next) {
    try {
      const { categoryId } = req.params;
      await menuService.deleteCategory(categoryId, req.tenant.id);
      res.json({ message: 'Category deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Deactivate category
   */
  async deactivateCategory(req, res, next) {
    try {
      const { categoryId } = req.params;
      const category = await menuService.deactivateCategory(categoryId, req.tenant.id);
      res.json({ 
        message: 'Category deactivated successfully',
        category 
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create menu item
   */
  async createItem(req, res, next) {
    try {
      const { error } = createItemSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      // Get categoryId from params or body
      const categoryId = req.params.categoryId || req.body.categoryId;
      
      if (!categoryId) {
        return res.status(400).json({ error: 'categoryId is required' });
      }

      const item = await menuService.createItem(categoryId, req.body);
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get items by category
   */
  async getItemsByCategory(req, res, next) {
    try {
      const { categoryId } = req.params;
      const items = await menuService.getItemsByCategory(categoryId);
      res.json(items);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get item by ID
   */
  async getItem(req, res, next) {
    try {
      const { itemId } = req.params;
      const item = await menuService.getItemById(itemId);

      if (!item) {
        return res.status(404).json({ error: 'Item not found' });
      }

      res.json(item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update menu item
   */
  async updateItem(req, res, next) {
    try {
      const { error } = updateItemSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const { itemId } = req.params;
      const item = await menuService.updateItem(itemId, req.body);
      res.json(item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete menu item
   */
  async deleteItem(req, res, next) {
    try {
      const { itemId } = req.params;
      await menuService.deleteItem(itemId);
      res.json({ message: 'Item deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get full menu (public endpoint)
   */
  async getFullMenu(req, res, next) {
    try {
      const menu = await menuService.getFullMenu(req.tenant.id);
      res.json(menu);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search menu items
   */
  async searchItems(req, res, next) {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ error: 'Search query required' });
      }

      const items = await menuService.searchItems(req.tenant.id, q);
      res.json(items);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reorder categories
   */
  async reorderCategories(req, res, next) {
    try {
      const { reorderData } = req.body;
      
      if (!Array.isArray(reorderData) || reorderData.length === 0) {
        return res.status(400).json({ error: 'reorderData must be a non-empty array' });
      }

      // Validate structure
      for (const item of reorderData) {
        if (!item.id || typeof item.position !== 'number') {
          return res.status(400).json({ 
            error: 'Each item must have id (string) and position (number)' 
          });
        }
      }

      const categories = await menuService.reorderCategories(req.tenant.id, reorderData);
      res.json(categories);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reorder menu items within a category
   */
  async reorderItems(req, res, next) {
    try {
      const { categoryId } = req.params;
      const { reorderData } = req.body;
      
      if (!Array.isArray(reorderData) || reorderData.length === 0) {
        return res.status(400).json({ error: 'reorderData must be a non-empty array' });
      }

      // Validate structure
      for (const item of reorderData) {
        if (!item.id || typeof item.position !== 'number') {
          return res.status(400).json({ 
            error: 'Each item must have id (string) and position (number)' 
          });
        }
      }

      const items = await menuService.reorderItems(categoryId, reorderData);
      res.json(items);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MenuController();

