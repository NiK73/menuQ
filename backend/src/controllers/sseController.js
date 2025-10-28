const EventEmitter = require('events');

class SSEController {
  constructor() {
    this.orderEmitter = new EventEmitter();
    this.clients = new Map(); // tenantId -> Set of response objects
  }

  /**
   * SSE endpoint for real-time order updates
   */
  streamOrders(req, res) {
    const tenantId = req.tenant.id;

    // Set SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || 'http://localhost:3000',
      'Access-Control-Allow-Credentials': 'true',
    });

    // Send initial connection message
    res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`);

    // Add client to tenant's client list
    if (!this.clients.has(tenantId)) {
      this.clients.set(tenantId, new Set());
    }
    this.clients.get(tenantId).add(res);

    // Send current orders on connection
    this.sendCurrentOrders(tenantId, res);

    // Handle client disconnect
    req.on('close', () => {
      const tenantClients = this.clients.get(tenantId);
      if (tenantClients) {
        tenantClients.delete(res);
        if (tenantClients.size === 0) {
          this.clients.delete(tenantId);
        }
      }
    });

    // Keep connection alive with heartbeat
    const heartbeat = setInterval(() => {
      if (res.destroyed) {
        clearInterval(heartbeat);
        return;
      }
      res.write(`data: ${JSON.stringify({ type: 'heartbeat', timestamp: Date.now() })}\n\n`);
    }, 30000); // 30 seconds

    req.on('close', () => {
      clearInterval(heartbeat);
    });
  }

  /**
   * Send current orders to a specific client
   */
  async sendCurrentOrders(tenantId, res) {
    try {
      const prisma = require('../config/database');
      const orders = await prisma.order.findMany({
        where: { tenantId },
        include: {
          table: true,
          orderItems: {
            include: {
              menuItem: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const transformedOrders = orders.map(order => ({
        ...order,
        totalAmount: Number(order.totalAmount),
        items: order.orderItems.map(item => ({
          ...item,
          price: Number(item.price),
        })),
        table: {
          name: order.table?.name || `Table ${order.table?.tableNumber || ''}`,
          location: order.table?.location,
        },
      }));

      res.write(`data: ${JSON.stringify({ 
        type: 'orders_update', 
        orders: transformedOrders,
        timestamp: Date.now()
      })}\n\n`);
    } catch (error) {
      console.error('Error sending current orders:', error);
      res.write(`data: ${JSON.stringify({ 
        type: 'error', 
        message: 'Failed to fetch orders',
        timestamp: Date.now()
      })}\n\n`);
    }
  }

  /**
   * Broadcast new order to all clients of a tenant
   */
  broadcastNewOrder(tenantId, order) {
    const tenantClients = this.clients.get(tenantId);
    if (!tenantClients || tenantClients.size === 0) return;

    const message = JSON.stringify({
      type: 'new_order',
      order: {
        ...order,
        totalAmount: Number(order.totalAmount),
        items: order.orderItems?.map(item => ({
          ...item,
          price: Number(item.price),
        })) || [],
        table: {
          name: order.table?.name || `Table ${order.table?.tableNumber || ''}`,
          location: order.table?.location,
        },
      },
      timestamp: Date.now(),
    });

    // Send to all connected clients for this tenant
    tenantClients.forEach(res => {
      if (!res.destroyed) {
        res.write(`data: ${message}\n\n`);
      }
    });
  }

  /**
   * Broadcast order update to all clients of a tenant
   */
  broadcastOrderUpdate(tenantId, order) {
    const tenantClients = this.clients.get(tenantId);
    if (!tenantClients || tenantClients.size === 0) return;

    const message = JSON.stringify({
      type: 'order_update',
      order: {
        ...order,
        totalAmount: Number(order.totalAmount),
        items: order.orderItems?.map(item => ({
          ...item,
          price: Number(item.price),
        })) || [],
        table: {
          name: order.table?.name || `Table ${order.table?.tableNumber || ''}`,
          location: order.table?.location,
        },
      },
      timestamp: Date.now(),
    });

    tenantClients.forEach(res => {
      if (!res.destroyed) {
        res.write(`data: ${message}\n\n`);
      }
    });
  }

  /**
   * Get connection stats
   */
  getStats() {
    const stats = {};
    this.clients.forEach((clients, tenantId) => {
      stats[tenantId] = clients.size;
    });
    return {
      totalTenants: this.clients.size,
      totalConnections: Array.from(this.clients.values()).reduce((sum, clients) => sum + clients.size, 0),
      tenantConnections: stats,
    };
  }
}

// Export singleton instance
module.exports = new SSEController();