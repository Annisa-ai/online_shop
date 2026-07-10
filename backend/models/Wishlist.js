const pool = require('../config/database');

class Wishlist {
  // Get all wishlist items for a user
  static async getByUser(userEmail) {
    const [rows] = await pool.execute(`
      SELECT w.id, w.product_id, w.user_email, w.created_at,
             p.name AS product_name, p.price, p.image, p.stock,
             c.name AS category_name
      FROM wishlists w
      JOIN products p ON w.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      WHERE w.user_email = ?
      ORDER BY w.created_at DESC
    `, [userEmail]);
    return rows;
  }

  // Check if a product is already in user's wishlist
  static async exists(userEmail, productId) {
    const [rows] = await pool.execute(
      'SELECT id FROM wishlists WHERE user_email = ? AND product_id = ?',
      [userEmail, productId]
    );
    return rows.length > 0;
  }

  // Add product to wishlist
  static async add(userEmail, productId) {
    // Check if already exists
    const alreadyExists = await this.exists(userEmail, productId);
    if (alreadyExists) {
      return { status: 'exists', message: 'Produk sudah ada di wishlist' };
    }

    const [result] = await pool.execute(
      'INSERT INTO wishlists (user_email, product_id) VALUES (?, ?)',
      [userEmail, productId]
    );
    return { status: 'added', id: result.insertId };
  }

  // Remove product from wishlist
  static async remove(userEmail, productId) {
    const [result] = await pool.execute(
      'DELETE FROM wishlists WHERE user_email = ? AND product_id = ?',
      [userEmail, productId]
    );
    return result.affectedRows > 0;
  }

  // Remove by wishlist ID
  static async removeById(id, userEmail) {
    const [result] = await pool.execute(
      'DELETE FROM wishlists WHERE id = ? AND user_email = ?',
      [id, userEmail]
    );
    return result.affectedRows > 0;
  }

  // Count wishlist items for a user
  static async count(userEmail) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) AS total FROM wishlists WHERE user_email = ?',
      [userEmail]
    );
    return rows[0].total;
  }
}

module.exports = Wishlist;