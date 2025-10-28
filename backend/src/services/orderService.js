const prisma = require('../config/database');
const { generateOrderNumber } = require('../utils/helpers');
const sseController = require('../controllers/sseController');

class OrderService {
  /**
   * Create a new order
   */
  async createOrder(tenantId, tableId, data) {
    const { items, notes } = data;

    // Validate items and calculate total
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of items) {
      const menuItem = await prisma.menuItem.findUnique({
        where: { id: item.menuItemId },
      });

      if (!menuItem || !menuItem.isAvailable) {
        throw new Error(`Item ${item.menuItemId} is not available`);
      }

      const itemTotal = parseFloat(menuItem.price) * item.quantity;
      totalAmount += itemTotal;

      orderItemsData.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: menuItem.price,
        notes: item.notes,
      });
    }

    // Create order with items
    const order = await prisma.order.create({
      data: {
        tenantId,
        tableId,
        orderNumber: generateOrderNumber(),
        totalAmount,
        notes,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        orderItems: {
          create: orderItemsData,
        },
      },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
        table: true,
      },
    });

    // Broadcast new order via SSE
    sseController.broadcastNewOrder(tenantId, order);

    return order;
  }

  /**
   * Get order by ID
   */
  async getOrderById(orderId) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
              },
            },
          },
        },
        table: {
          select: {
            id: true,
            tableNumber: true,
          },
        },
      },
    });

    return order;
  }

  /**
   * Get all orders for a tenant
   */
  async getOrders(tenantId, filters = {}) {
    const { status, tableId, page = 1, limit = 20 } = filters;

    const where = { tenantId };
    if (status) where.status = status;
    if (tableId) where.tableId = tableId;

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          orderItems: {
            include: {
              menuItem: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                },
              },
            },
          },
          table: {
            select: {
              id: true,
              tableNumber: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return { orders, total };
  }

  /**
   * Update order status
   */
  async updateOrderStatus(orderId, status) {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
        table: true,
      },
    });

    // Broadcast order update via SSE
    sseController.broadcastOrderUpdate(order.tenantId, order);

    return order;
  }

  /**
   * Update payment status
   */
  async updatePaymentStatus(orderId, paymentStatus, paymentMethod = null) {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus,
        paymentMethod,
      },
    });

    return order;
  }

  /**
   * Get order statistics for tenant
   */
  async getOrderStats(tenantId, dateFrom = null, dateTo = null) {
    const where = { tenantId };

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const [
      totalOrders,
      totalRevenue,
      statusCounts,
      recentOrders,
    ] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.aggregate({
        where: { ...where, paymentStatus: 'PAID' },
        _sum: { totalAmount: true },
      }),
      prisma.order.groupBy({
        by: ['status'],
        where,
        _count: true,
      }),
      prisma.order.findMany({
        where,
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          table: {
            select: { tableNumber: true },
          },
        },
      }),
    ]);

    return {
      totalOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      statusCounts: statusCounts.reduce((acc, item) => {
        acc[item.status] = item._count;
        return acc;
      }, {}),
      recentOrders,
    };
  }

  /**
   * Cancel order
   */
  async cancelOrder(orderId) {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
    });

    return order;
  }
}

module.exports = new OrderService();

