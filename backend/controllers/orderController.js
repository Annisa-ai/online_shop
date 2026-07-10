const Order = require('../models/Order');

class OrderController {
  // GET /api/orders
  static async getAll(req, res) {
    try {
      const orders = await Order.getAll();
      res.json({
        success: true,
        data: orders,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data pesanan',
        error: error.message,
      });
    }
  }

  // GET /api/orders/:id
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const order = await Order.getById(id);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Pesanan tidak ditemukan',
        });
      }

      res.json({
        success: true,
        data: order,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil detail pesanan',
        error: error.message,
      });
    }
  }

  // POST /api/orders
  static async create(req, res) {
    try {
      const { customer_name, customer_email, customer_phone, shipping_address, items } = req.body;

      // Validasi field wajib
      if (!customer_name || !customer_email || !shipping_address || !items) {
        return res.status(400).json({
          success: false,
          message: 'Field customer_name, customer_email, shipping_address, dan items wajib diisi',
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Items harus berupa array dan tidak boleh kosong',
        });
      }

      // Validasi setiap item
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item.product_id || !item.quantity || !item.price) {
          return res.status(400).json({
            success: false,
            message: `Item ke-${i + 1} harus memiliki product_id, quantity, dan price`,
          });
        }
        if (item.quantity <= 0 || item.price <= 0) {
          return res.status(400).json({
            success: false,
            message: `Item ke-${i + 1}: quantity dan price harus lebih dari 0`,
          });
        }
      }

      const order = await Order.create({
        customer_name,
        customer_email,
        customer_phone: customer_phone || null,
        shipping_address,
        items,
      });

      res.status(201).json({
        success: true,
        message: 'Pesanan berhasil dibuat',
        data: order,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal membuat pesanan',
        error: error.message,
      });
    }
  }

  // PUT /api/orders/:id
  static async update(req, res) {
    try {
      const { id } = req.params;

      const existingOrder = await Order.getById(id);
      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: 'Pesanan tidak ditemukan',
        });
      }

      const { customer_name, customer_email, customer_phone, shipping_address, status } = req.body;

      // Validasi status jika dikirim
      if (status !== undefined) {
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
          return res.status(400).json({
            success: false,
            message: 'Status harus salah satu dari: ' + validStatuses.join(', '),
          });
        }
      }

      const order = await Order.update(id, {
        customer_name,
        customer_email,
        customer_phone,
        shipping_address,
        status,
      });

      res.json({
        success: true,
        message: 'Pesanan berhasil diperbarui',
        data: order,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal memperbarui pesanan',
        error: error.message,
      });
    }
  }

  // DELETE /api/orders/:id
  static async delete(req, res) {
    try {
      const { id } = req.params;

      const existingOrder = await Order.getById(id);
      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: 'Pesanan tidak ditemukan',
        });
      }

      await Order.delete(id);

      res.json({
        success: true,
        message: 'Pesanan berhasil dihapus',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus pesanan',
        error: error.message,
      });
    }
  }
}

module.exports = OrderController;