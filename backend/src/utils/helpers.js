/**
 * Generate unique order number
 */
const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

/**
 * Pagination helper
 */
const paginate = (page = 1, limit = 10) => {
  const parsedPage = parseInt(page, 10);
  const parsedLimit = parseInt(limit, 10);
  
  return {
    skip: (parsedPage - 1) * parsedLimit,
    take: parsedLimit,
  };
};

/**
 * Format pagination response
 */
const formatPaginatedResponse = (data, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    data,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};

/**
 * Sanitize subdomain (lowercase, alphanumeric + hyphen)
 */
const sanitizeSubdomain = (subdomain) => {
  return subdomain
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

module.exports = {
  generateOrderNumber,
  paginate,
  formatPaginatedResponse,
  sanitizeSubdomain,
};

