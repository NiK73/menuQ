const tenantService = require('../services/tenantService');
const Joi = require('joi');

// Validation schemas
const updateTenantSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  email: Joi.string().email().optional().allow(''),
  phone: Joi.string().max(20).optional().allow(''),
  address: Joi.string().max(500).optional().allow(''),
  description: Joi.string().max(1000).optional().allow(''),
  logo: Joi.string().uri().optional().allow('')
});

const updateThemeSchema = Joi.object({
  theme: Joi.object().required()
});

class TenantController {
  /**
   * Get tenant by ID (public endpoint for restaurant pages)
   */
  async getTenantById(req, res, next) {
    try {
      const tenant = await tenantService.getTenant(req.tenant.id);
      
      if (!tenant) {
        return res.status(404).json({ error: 'Tenant not found' });
      }

      // Return only public information
      const publicTenant = {
        id: tenant.id,
        name: tenant.name,
        subdomain: tenant.subdomain,
        address: tenant.address,
        description: tenant.description,
        logo: tenant.logo,
        theme: tenant.theme,
        isActive: tenant.isActive,
      };

      res.json(publicTenant);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get tenant settings (admin endpoint)
   */
  async getTenant(req, res, next) {
    try {
      const tenant = await tenantService.getTenant(req.tenant.id);
      
      if (!tenant) {
        return res.status(404).json({ error: 'Tenant not found' });
      }

      res.json(tenant);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update tenant settings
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
   * Update tenant theme
   */
  async updateTheme(req, res, next) {
    try {
      const { error } = updateThemeSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const tenant = await tenantService.updateTenantTheme(req.tenant.id, req.body.theme);
      res.json(tenant);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TenantController();