const tableService = require('../services/tableService');
const Joi = require('joi');

// Validation schemas
const createTableSchema = Joi.object({
  name: Joi.string().required(),
  tableNumber: Joi.string().optional(),
  capacity: Joi.number().integer().min(1).optional(),
  location: Joi.string().optional(),
});

const bulkCreateSchema = Joi.object({
  count: Joi.number().integer().min(1).max(100).required(),
});

class TableController {
  /**
   * Create a new table
   */
  async createTable(req, res, next) {
    try {
      const { error } = createTableSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const table = await tableService.createTable(req.tenant.id, req.body);
      res.status(201).json(table);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all tables
   */
  async getTables(req, res, next) {
    try {
      const tables = await tableService.getTables(req.tenant.id);
      res.json(tables);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get table by ID
   */
  async getTable(req, res, next) {
    try {
      const { tableId } = req.params;
      const table = await tableService.getTableById(tableId);

      if (!table) {
        return res.status(404).json({ error: 'Table not found' });
      }

      res.json(table);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update table
   */
  async updateTable(req, res, next) {
    try {
      const { tableId } = req.params;
      const table = await tableService.updateTable(tableId, req.body);
      res.json(table);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete table
   */
  async deleteTable(req, res, next) {
    try {
      const { tableId } = req.params;
      await tableService.deleteTable(tableId);
      res.json({ message: 'Table deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Regenerate QR code
   */
  async regenerateQR(req, res, next) {
    try {
      const { tableId } = req.params;
      const table = await tableService.regenerateQR(tableId);
      res.json(table);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Bulk create tables
   */
  async bulkCreate(req, res, next) {
    try {
      const { error } = bulkCreateSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const { count } = req.body;
      const tables = await tableService.bulkCreateTables(req.tenant.id, count);
      res.status(201).json(tables);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TableController();

