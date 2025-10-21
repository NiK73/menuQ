const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const tenantRoutes = require('./tenantRoutes');
const menuRoutes = require('./menuRoutes');
const tableRoutes = require('./tableRoutes');
const orderRoutes = require('./orderRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/tenants', tenantRoutes);

// Nest menu, tables, and orders under /tenants/:tenantId
router.use('/tenants/:tenantId/menu', menuRoutes);
router.use('/tenants/:tenantId/tables', tableRoutes);
router.use('/tenants/:tenantId/orders', orderRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;

