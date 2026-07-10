const pool = require('../config/database');

class Order {
  // Get all orders with their details
  static async getAll() {
    const [orders] = await pool.execute(`
      SELECT * FROM orders ORDER BY created_at DESC
    `);

    // Attach items to each order
    for (const order of orders) {
      const [items] = await pool.execute(`
        SELECT od.*, p.name AS product_name
        FROM order_details od
        LEFT JOIN products p ON od.product_id = p.id
        WHERE od.order_id = ?
      `, [order.id]);
      order.items = items;
    }

    return orders;
  }

  // Get order by ID with details
  static async getById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?',
      [id]
    );

    if (rows.length === 0) return null;

    const order = rows[0];
    const [items] = await pool.execute(`
      SELECT od.*, p.name AS product_name
      FROM order_details od
      LEFT JOIN products p ON od.product_id = p.id
      WHERE od.order_id = ?
    `, [order.id]);
    order.items = items;

    return order;
  }

  // Create order with details (transaction)
  static async create(data) {
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      payment_method, // 'transfer' or 'cod'
      items, // array of { product_id, quantity, price }
    } = data;

    const normalizedPaymentMethod = ['transfer', 'cod'].includes(payment_method) ? payment_method : 'transfer';
    const paymentStatus = normalizedPaymentMethod === 'cod' ? 'unpaid' : 'pending';

    // Hitung total
    const total_amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [columns] = await connection.execute("SHOW COLUMNS FROM orders");
      const columnNames = columns.map((column) => column.Field);
      const hasPaymentMethod = columnNames.includes('payment_method');
      const hasPaymentStatus = columnNames.includes('payment_status');

      let query;
      let params;

      if (hasPaymentMethod && hasPaymentStatus) {
        query = `INSERT INTO orders (customer_name, customer_email, customer_phone, shipping_address, total_amount, status, payment_method, payment_status)
                 VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`;
        params = [customer_name, customer_email, customer_phone, shipping_address, total_amount, normalizedPaymentMethod, paymentStatus];
      } else {
        query = `INSERT INTO orders (customer_name, customer_email, customer_phone, shipping_address, total_amount, status)
                 VALUES (?, ?, ?, ?, ?, 'pending')`;
        params = [customer_name, customer_email, customer_phone, shipping_address, total_amount];
      }

      const [orderResult] = await connection.execute(query, params);
      const orderId = orderResult.insertId;

      // Insert order details
      for (const item of items) {
        await connection.execute(
          `INSERT INTO order_details (order_id, product_id, quantity, price)
           VALUES (?, ?, ?, ?)`,
          [orderId, item.product_id, item.quantity, item.price]
        );
      }

      await connection.commit();

      const createdOrder = await this.getById(orderId);
      if (createdOrder) {
        createdOrder.payment_method = normalizedPaymentMethod;
        createdOrder.payment_status = paymentStatus;
      }

      return createdOrder;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Update order status
  static async update(id, data) {
    const { customer_name, customer_email, customer_phone, shipping_address, status } = data;

    const fields = [];
    const values = [];

    if (customer_name !== undefined) {
      fields.push('customer_name = ?');
      values.push(customer_name);
    }
    if (customer_email !== undefined) {
      fields.push('customer_email = ?');
      values.push(customer_email);
    }
    if (customer_phone !== undefined) {
      fields.push('customer_phone = ?');
      values.push(customer_phone);
    }
    if (shipping_address !== undefined) {
      fields.push('shipping_address = ?');
      values.push(shipping_address);
    }
    if (status !== undefined) {
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        throw new Error('Status tidak valid');
      }
      fields.push('status = ?');
      values.push(status);
    }

    if (fields.length === 0) {
      return this.getById(id);
    }

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE orders SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return this.getById(id);
  }

  // Delete order (cascade will delete order_details)
  static async delete(id) {
    const [result] = await pool.execute('DELETE FROM orders WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Order;