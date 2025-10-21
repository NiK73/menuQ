const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { extractTenantContext, validateTenantAccess } = require('../middlewares/tenantContext');

// Public routes (require tenant context only)
router.get('/full', extractTenantContext, menuController.getFullMenu.bind(menuController));
router.get('/search', extractTenantContext, menuController.searchItems.bind(menuController));
router.get('/items/:itemId', extractTenantContext, menuController.getItem.bind(menuController));

// Protected routes (require auth + tenant context)
// Categories
router.post('/categories', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), menuController.createCategory.bind(menuController));
router.get('/categories', extractTenantContext, menuController.getCategories.bind(menuController));
router.put('/categories/:categoryId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), menuController.updateCategory.bind(menuController));
router.delete('/categories/:categoryId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), menuController.deleteCategory.bind(menuController));
router.post('/categories/reorder', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), menuController.reorderCategories.bind(menuController));

// Items
router.post('/categories/:categoryId/items', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), menuController.createItem.bind(menuController));
router.post('/items', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), menuController.createItem.bind(menuController));
router.get('/categories/:categoryId/items', extractTenantContext, menuController.getItemsByCategory.bind(menuController));
router.put('/items/:itemId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), menuController.updateItem.bind(menuController));
router.delete('/items/:itemId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), menuController.deleteItem.bind(menuController));
router.post('/categories/:categoryId/items/reorder', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), menuController.reorderItems.bind(menuController));

module.exports = router;

