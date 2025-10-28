const bannerService = require('../services/bannerService');
const Joi = require('joi');

// Validation schemas
const createBannerSchema = Joi.object({
  title: Joi.string().max(100).optional().allow(''),
  image: Joi.string().uri().required(),
  link: Joi.string().uri().optional().allow('')
});

const updateBannerSchema = Joi.object({
  title: Joi.string().max(100).optional().allow(''),
  image: Joi.string().uri().optional(),
  link: Joi.string().uri().optional().allow(''),
  isActive: Joi.boolean().optional()
});

const reorderBannersSchema = Joi.object({
  reorderData: Joi.array().items(
    Joi.object({
      id: Joi.string().uuid().required(),
      position: Joi.number().integer().min(0).required()
    })
  ).required()
});

class BannerController {
  /**
   * Get banners (public - only active banners)
   */
  async getBanners(req, res, next) {
    try {
      const banners = await bannerService.getBanners(req.tenant.id);
      res.json(banners);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all banners (admin - including inactive)
   */
  async getAllBanners(req, res, next) {
    try {
      const banners = await bannerService.getAllBanners(req.tenant.id);
      res.json(banners);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create banner
   */
  async createBanner(req, res, next) {
    try {
      const { error } = createBannerSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const banner = await bannerService.createBanner(req.tenant.id, req.body);
      res.status(201).json(banner);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update banner
   */
  async updateBanner(req, res, next) {
    try {
      const { bannerId } = req.params;
      const { error } = updateBannerSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const banner = await bannerService.updateBanner(bannerId, req.tenant.id, req.body);
      res.json(banner);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete banner
   */
  async deleteBanner(req, res, next) {
    try {
      const { bannerId } = req.params;
      await bannerService.deleteBanner(bannerId, req.tenant.id);
      res.json({ message: 'Banner deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reorder banners
   */
  async reorderBanners(req, res, next) {
    try {
      const { error } = reorderBannersSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      await bannerService.reorderBanners(req.tenant.id, req.body.reorderData);
      res.json({ message: 'Banners reordered successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BannerController();