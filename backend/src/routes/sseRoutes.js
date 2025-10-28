const express = require('express');
const router = express.Router();
const sseController = require('../controllers/sseController');
const { extractTenantContext } = require('../middlewares/tenantContext');

// SSE endpoint for real-time order updates
router.get('/orders', extractTenantContext, sseController.streamOrders.bind(sseController));

// Stats endpoint (for monitoring)
router.get('/stats', (req, res) => {
  res.json(sseController.getStats());
});

module.exports = router;