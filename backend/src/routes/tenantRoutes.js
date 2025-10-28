const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { extractTenantContext, validateTenantAccess } = require('../middlewares/tenantContext');

// Public tenant routes
router.get('/:tenantId', extractTenantContext, tenantController.getTenantById.bind(tenantController));

// Tenant settings routes (admin)
router.get('/:tenantId/settings', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), tenantController.getTenant.bind(tenantController));
router.put('/:tenantId/settings', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), tenantController.updateTenant.bind(tenantController));
router.put('/:tenantId/theme', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), tenantController.updateTheme.bind(tenantController));

module.exports = router;