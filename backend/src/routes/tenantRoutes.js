const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { extractTenantContext, validateTenantAccess } = require('../middlewares/tenantContext');

// Super admin routes
router.post('/', authenticateToken, requireRole('SUPER_ADMIN'), tenantController.createTenant.bind(tenantController));
router.get('/all', authenticateToken, requireRole('SUPER_ADMIN'), tenantController.listTenants.bind(tenantController));
router.delete('/:tenantId', authenticateToken, requireRole('SUPER_ADMIN'), tenantController.deleteTenant.bind(tenantController));

// Tenant admin routes (requires tenant context)
router.get('/current', extractTenantContext, tenantController.getCurrentTenant.bind(tenantController));
router.get('/:tenantId', authenticateToken, tenantController.getTenant.bind(tenantController));
router.put('/current', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), tenantController.updateTenant.bind(tenantController));

module.exports = router;

