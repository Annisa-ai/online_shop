const pool = require('../config/database');

class Product {
  // Get all products with category name
  static async getAll() {
    const [rows] = await pool.execute(`
      SELECT p.*, c.name AS category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      ORDER BY p.created_at DESC
    `);
    return rows;
  }

  // Get product by ID
  static async getById(id) {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  // Create new product
  static async create(data) {
    const { category_id, name, price, stock, description, image } = data;
    const [result] = await pool.execute(
      `INSERT INTO products (category_id, name, price, stock, description, image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [category_id, name, price, stock, description || null, image || null]
    );
    return this.getById(result.insertId);
  }

  // Update product by ID
  static async update(id, data) {
    const { category_id, name, price, stock, description, image } = data;

    const fields = [];
    const values = [];

    if (category_id !== undefined) {
      fields.push('category_id = ?');
      values.push(category_id);
    }
    if (name !== undefined) {
      fields.push('name = ?');
      values.push(name);
    }
    if (price !== undefined) {
      fields.push('price = ?');
      values.push(price);
    }
    if (stock !== undefined) {
      fields.push('stock = ?');
      values.push(stock);
    }
    if (description !== undefined) {
      fields.push('description = ?');
      values.push(description);
    }
    if (image !== undefined) {
      fields.push('image = ?');
      values.push(image);
    }

    if (fields.length === 0) {
      return this.getById(id);
    }

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return this.getById(id);
  }

  // Delete product by ID
  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM products WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Product;