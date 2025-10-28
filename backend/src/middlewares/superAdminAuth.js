const validateSuperAdminSecretKey = (req, res, next) => {
  const { secretKey } = req.body;
  const expectedSecretKey = process.env.SUPER_ADMIN_SECRET_KEY;

  if (!secretKey) {
    return res.status(400).json({ 
      error: 'Secret key is required for Super Admin operations' 
    });
  }

  if (secretKey !== expectedSecretKey) {
    return res.status(403).json({ 
      error: 'Invalid secret key' 
    });
  }

  // Remove secret key from request body for security
  delete req.body.secretKey;
  next();
};

const requireSuperAdmin = (req, res, next) => {
  if (req.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ 
      error: 'Super Admin access required' 
    });
  }
  next();
};

module.exports = { 
  validateSuperAdminSecretKey, 
  requireSuperAdmin 
};