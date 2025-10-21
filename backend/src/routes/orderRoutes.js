const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { extractTenantContext, validateTenantAccess } = require('../middlewares/tenantContext');

// Public route (customers can place orders)
router.post('/', extractTenantContext, orderController.createOrder.bind(orderController));
router.get('/:orderId', extractTenantContext, orderController.getOrder.bind(orderController));

// Protected routes (staff/admin management)
router.get('/', extractTenantContext, authenticateToken, validateTenantAccess, orderController.getOrders.bind(orderController));
router.put('/:orderId/status', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), orderController.updateStatus.bind(orderController));
router.patch('/:orderId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), orderController.updateStatus.bind(orderController));
router.put('/:orderId/payment', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), orderController.updatePayment.bind(orderController));
router.get('/stats/overview', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN'), orderController.getStats.bind(orderController));
router.delete('/:orderId', extractTenantContext, authenticateToken, validateTenantAccess, requireRole('ADMIN', 'STAFF'), orderController.cancelOrder.bind(orderController));

module.exports = router;

