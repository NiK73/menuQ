const prisma = require('../config/database');

/**
 * Middleware to extract and validate tenant context from URL params, subdomain or header
 */
const extractTenantContext = async (req, res, next) => {
  try {
    // Try to get tenant from URL params first (highest priority)
    let tenantIdentifier = req.params.tenantId;
    
    // If not in params, try headers
    if (!tenantIdentifier) {
      tenantIdentifier = req.headers['x-tenant-id'] || req.headers['x-tenant-subdomain'];
    }
    
    // If subdomain is in hostname (e.g., restaurant1.qrmenu.com)
    if (!tenantIdentifier) {
      const hostname = req.hostname || req.get('host');
      const parts = hostname.split('.');
      if (parts.length > 2) {
        tenantIdentifier = parts[0];
      }
    }

    if (!tenantIdentifier) {
      return res.status(400).json({ error: 'Tenant identifier required' });
    }

    // Fetch tenant from database
    const tenant = await prisma.tenant.findFirst({
      where: {
        OR: [
          { id: tenantIdentifier },
          { subdomain: tenantIdentifier }
        ],
        isActive: true
      }
    });

    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found or inactive' });
    }

    // Attach tenant to request
    req.tenant = tenant;
    next();
  } catch (error) {
    console.error('Tenant context error:', error);
    return res.status(500).json({ error: 'Error fetching tenant context' });
  }
};

/**
 * Middleware to ensure user belongs to the tenant in context
 */
const validateTenantAccess = (req, res, next) => {
  if (!req.user || !req.tenant) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Super admin can access any tenant
  if (req.user.role === 'SUPER_ADMIN') {
    return next();
  }

  if (req.user.tenantId !== req.tenant.id) {
    return res.status(403).json({ error: 'Access denied to this tenant' });
  }

  next();
};

module.exports = {
  extractTenantContext,
  validateTenantAccess,
};

