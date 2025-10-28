const express = require('express');
const router = express.Router();
const superAdminController = require('../controllers/superAdminController');
const { validateSuperAdminSecretKey, requireSuperAdmin } = require('../middlewares/superAdminAuth');
const { authenticateToken } = require('../middlewares/auth');

// Setup route (one-time, protected by secret key)
console.log('Registering Super Admin setup route: POST /setup/super-admin');
router.post('/setup/super-admin', validateSuperAdminSecretKey, superAdminController.setup.bind(superAdminController));

// Authentication routes (protected by secret key)
router.post('/auth/super-admin/login', validateSuperAdminSecretKey, superAdminController.login.bind(superAdminController));
router.put('/auth/super-admin/password', validateSuperAdminSecretKey, superAdminController.updatePassword.bind(superAdminController));
router.put('/auth/super-admin/profile', validateSuperAdminSecretKey, superAdminController.updateProfile.bind(superAdminController));

// Test route to verify super admin routes are loaded
router.get('/super-admin/test', (req, res) => {
  res.json({ message: 'Super Admin routes are working!', timestamp: new Date().toISOString() });
});

// Super Admin operations (protected by JWT + role check)
router.post('/super-admin/tenants', authenticateToken, requireSuperAdmin, superAdminController.createTenant.bind(superAdminController));
router.get('/super-admin/tenants', authenticateToken, requireSuperAdmin, superAdminController.getTenants.bind(superAdminController));
router.get('/super-admin/analytics/overview', authenticateToken, requireSuperAdmin, superAdminController.getSystemStats.bind(superAdminController));

module.exports = router;