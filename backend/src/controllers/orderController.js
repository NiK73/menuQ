const orderService = require('../services/orderService');
const Joi = require('joi');

// Validation schemas
const createOrderSchema = Joi.object({
  tableId: Joi.string().uuid().required(),
  items: Joi.array().items(
    Joi.object({
      menuItemId: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      notes: Joi.string().allow('').optional(), // Allow empty string
    })
  ).min(1).required(),
  notes: Joi.string().allow('').optional(), // Allow empty string
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('PENDING', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED').required(),
});

const updatePaymentSchema = Joi.object({
  paymentStatus: Joi.string().valid('PAID', 'UNPAID', 'REFUNDED').required(),
  paymentMethod: Joi.string().allow('').optional(), // Allow empty string
});

class OrderController {
  /**
   * Create a new order
   */
  async createOrder(req, res, next) {
    try {
      const { error } = createOrderSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const { tableId, ...orderData } = req.body;
      const order = await orderService.createOrder(req.tenant.id, tableId, orderData);
      res.status(201).json(order);
    } catch (error) {
      if (error.message.includes('not available')) {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  }

  /**
   * Get order by ID
   */
  async getOrder(req, res, next) {
    try {
      const { orderId } = req.params;
      const order = await orderService.getOrderById(orderId);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      res.json(order);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all orders
   */
  async getOrders(req, res, next) {
    try {
      const { status, tableId, page, limit } = req.query;
      const result = await orderService.getOrders(req.tenant.id, {
        status,
        tableId,
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 20,
      });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update order status
   */
  async updateStatus(req, res, next) {
    try {
      const { error } = updateStatusSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const { orderId } = req.params;
      const { status } = req.body;
      const order = await orderService.updateOrderStatus(orderId, status);
      res.json(order);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update payment status
   */
  async updatePayment(req, res, next) {
    try {
      const { error } = updatePaymentSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }

      const { orderId } = req.params;
      const { paymentStatus, paymentMethod } = req.body;
      const order = await orderService.updatePaymentStatus(orderId, paymentStatus, paymentMethod);
      res.json(order);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get order statistics
   */
  async getStats(req, res, next) {
    try {
      const { dateFrom, dateTo } = req.query;
      const stats = await orderService.getOrderStats(req.tenant.id, dateFrom, dateTo);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cancel order
   */
  async cancelOrder(req, res, next) {
    try {
      const { orderId } = req.params;
      const order = await orderService.cancelOrder(orderId);
      res.json(order);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();

