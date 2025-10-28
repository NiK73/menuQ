const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

class SuperAdminController {
  // Setup Super Admin (One-time, Protected)
  async setup(req, res) {
    try {
      const { email, password, name } = req.body;

      // Check if super admin already exists
      const existingSuperAdmin = await prisma.user.findFirst({
        where: { role: 'SUPER_ADMIN' }
      });

      if (existingSuperAdmin) {
        return res.status(400).json({ 
          error: 'Super Admin already exists' 
        });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 12);

      // Create super admin
      const superAdmin = await prisma.user.create({
        data: {
          email,
          name,
          password: passwordHash,
          role: 'SUPER_ADMIN',
          tenantId: null,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        }
      });

      res.status(201).json({
        success: true,
        message: 'Super Admin created successfully',
        user: superAdmin,
      });
    } catch (error) {
      console.error('Super Admin setup error:', error);
      res.status(500).json({ error: 'Failed to create Super Admin' });
    }
  }

  // Super Admin Login (Protected)
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find super admin
      const superAdmin = await prisma.user.findFirst({
        where: { 
          email,
          role: 'SUPER_ADMIN' 
        }
      });

      if (!superAdmin) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, superAdmin.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: superAdmin.id, 
          role: superAdmin.role,
          tenantId: null 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.json({
        user: {
          id: superAdmin.id,
          email: superAdmin.email,
          name: superAdmin.name,
          role: superAdmin.role,
          tenantId: null,
        },
        token,
      });
    } catch (error) {
      console.error('Super Admin login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  }

  // Change Super Admin Password (Protected)
  async updatePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;

      // Find super admin
      const superAdmin = await prisma.user.findFirst({
        where: { role: 'SUPER_ADMIN' }
      });

      if (!superAdmin) {
        return res.status(404).json({ error: 'Super Admin not found' });
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, superAdmin.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, 12);

      // Update password
      await prisma.user.update({
        where: { id: superAdmin.id },
        data: { password: newPasswordHash }
      });

      res.json({ 
        success: true, 
        message: 'Password updated successfully' 
      });
    } catch (error) {
      console.error('Password update error:', error);
      res.status(500).json({ error: 'Failed to update password' });
    }
  }

  // Update Super Admin Profile (Protected)
  async updateProfile(req, res) {
    try {
      const { name, email } = req.body;

      // Find super admin
      const superAdmin = await prisma.user.findFirst({
        where: { role: 'SUPER_ADMIN' }
      });

      if (!superAdmin) {
        return res.status(404).json({ error: 'Super Admin not found' });
      }

      // Update profile
      const updatedSuperAdmin = await prisma.user.update({
        where: { id: superAdmin.id },
        data: { name, email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        }
      });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        user: updatedSuperAdmin,
      });
    } catch (error) {
      console.error('Profile update error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }

  // Create Tenant (Super Admin Only)
  async createTenant(req, res) {
    try {
      const { 
        name, 
        subdomain, 
        email, 
        phone, 
        address, 
        description, 
        logo, 
        adminUser, 
        theme 
      } = req.body;

      // Check if subdomain already exists
      const existingTenant = await prisma.tenant.findUnique({
        where: { subdomain }
      });

      if (existingTenant) {
        return res.status(400).json({ error: 'Subdomain already exists' });
      }

      // Create tenant and admin user in a transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create tenant
        const tenant = await tx.tenant.create({
          data: {
            name,
            subdomain,
            email,
            phone,
            address,
            description,
            logo,
            theme,
            isActive: true,
          }
        });

        // Hash admin user password
        const passwordHash = await bcrypt.hash(adminUser.password, 12);

        // Create admin user
        const user = await tx.user.create({
          data: {
            email: adminUser.email,
            name: adminUser.name,
            password: passwordHash,
            role: 'ADMIN', // Use ADMIN role as per your schema
            tenantId: tenant.id,
          },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            tenantId: true,
          }
        });

        return { tenant, user };
      });

      res.status(201).json({
        tenant: {
          id: result.tenant.id,
          name: result.tenant.name,
          subdomain: result.tenant.subdomain,
          email: result.tenant.email,
          isActive: result.tenant.isActive,
          createdAt: result.tenant.createdAt,
        },
        adminUser: result.user,
        credentials: {
          loginUrl: `${process.env.FRONTEND_URL}/login`,
          email: adminUser.email,
          temporaryPassword: adminUser.password,
        }
      });
    } catch (error) {
      console.error('Tenant creation error:', error);
      res.status(500).json({ error: 'Failed to create tenant' });
    }
  }

  // Get All Tenants (Super Admin Only)
  async getTenants(req, res) {
    try {
      const { page = 1, limit = 20, status = 'all' } = req.query;
      const skip = (page - 1) * limit;

      const where = {};
      if (status === 'active') where.isActive = true;
      if (status === 'inactive') where.isActive = false;

      const [tenants, total] = await Promise.all([
        prisma.tenant.findMany({
          where,
          skip: parseInt(skip),
          take: parseInt(limit),
          include: {
            _count: {
              select: {
                users: true,
                orders: true,
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.tenant.count({ where })
      ]);

      const tenantsWithStats = tenants.map(tenant => ({
        id: tenant.id,
        name: tenant.name,
        subdomain: tenant.subdomain,
        email: tenant.email,
        isActive: tenant.isActive,
        userCount: tenant._count.users,
        orderCount: tenant._count.orders,
        createdAt: tenant.createdAt,
        lastActivity: tenant.updatedAt,
      }));

      res.json({
        tenants: tenantsWithStats,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit),
        }
      });
    } catch (error) {
      console.error('Get tenants error:', error);
      res.status(500).json({ error: 'Failed to fetch tenants' });
    }
  }

  // Get System Stats (Super Admin Only)
  async getSystemStats(req, res) {
    try {
      const [
        totalTenants,
        activeTenants,
        totalUsers,
        totalOrders,
        ordersToday
      ] = await Promise.all([
        prisma.tenant.count(),
        prisma.tenant.count({ where: { isActive: true } }),
        prisma.user.count({ where: { role: { not: 'SUPER_ADMIN' } } }),
        prisma.order.count(),
        prisma.order.count({
          where: {
            createdAt: {
              gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        })
      ]);

      // Calculate total revenue (you might want to add this field to your schema)
      const revenueResult = await prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: 'COMPLETED' }
      });

      const revenueTodayResult = await prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          status: 'COMPLETED',
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0))
          }
        }
      });

      res.json({
        stats: {
          totalTenants,
          activeTenants,
          totalUsers,
          totalOrders,
          totalRevenue: revenueResult._sum.totalAmount || 0,
          ordersToday,
          revenueToday: revenueTodayResult._sum.totalAmount || 0,
        },
        growth: {
          tenantsGrowth: '+12%', // You can calculate this based on historical data
          ordersGrowth: '+8.5%',
          revenueGrowth: '+15.2%'
        }
      });
    } catch (error) {
      console.error('Get system stats error:', error);
      res.status(500).json({ error: 'Failed to fetch system stats' });
    }
  }
}

module.exports = new SuperAdminController();