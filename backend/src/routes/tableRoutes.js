const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { extractTenantContext, validateTenantAccess } = require('../middlewares/tenantContext');

// Public route (for accessing table info via QR code)
router.get('/:tableId', extractTenantContext, tableController.getTable.bind(tableController));

// Protected routes
router.post('/', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), tableController.createTable.bind(tableController));
router.post('/bulk', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), tableController.bulkCreate.bind(tableController));
router.get('/', extractTenantContext, authenticateToken, validateTenantAccess, tableController.getTables.bind(tableController));
router.put('/:tableId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), tableController.updateTable.bind(tableController));
router.delete('/:tableId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), tableController.deleteTable.bind(tableController));
router.post('/:tableId/regenerate-qr', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), tableController.regenerateQR.bind(tableController));

module.exports = router;

