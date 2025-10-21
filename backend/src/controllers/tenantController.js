const tenantService = require('../services/tenantService');
const Joi = require('joi');

// Validation schemas
const createTenantSchema = Joi.object({
  name: Joi.string().required(),
  subdomain: Joi.string().required(),
  email: Joi.string().email().optional(),
  phone: Joi.string().optional(),
  address: Joi.string().optional(),
  description: Joi.string().optional(),
  logo: Joi.string().uri().optional(),
  theme: Joi.object().optional(),
});

const updateTenantSchema = Joi.object({
  name: Joi.string().optional(),
  subdomain: Joi.string().optional(),
  logo: Joi.string().uri().allow(null).optional(),
  theme: Joi.object().optional(),
  isActive: Joi.boolean().optional(),
});

class TenantController {
  /**
   * Create a new tenant
   */
  async createTenant(req, res, next) {
    try {
      const { error } = createTenantSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const tenant = await tenantService.createTenant(req.body);
      res.status(201).json(tenant);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get tenant by ID
   */
  async getTenant(req, res, next) {
    try {
      const { tenantId } = req.params;
      const tenant = await tenantService.getTenantById(tenantId);

      if (!tenant) {
        return res.status(404).json({ error: 'Tenant not found' });
      }

      res.json(tenant);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current tenant (from context)
   */
  async getCurrentTenant(req, res, next) {
    try {
      res.json(req.tenant);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update tenant
   */
  async updateTenant(req, res, next) {
    try {
      const { error } = updateTenantSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const tenant = await tenantService.updateTenant(req.tenant.id, req.body);
      res.json(tenant);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete tenant
   */
  async deleteTenant(req, res, next) {
    try {
      const { tenantId } = req.params;
      await tenantService.deleteTenant(tenantId);
      res.json({ message: 'Tenant deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List all tenants (super admin only)
   */
  async listTenants(req, res, next) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await tenantService.listTenants(parseInt(page), parseInt(limit));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TenantController();

