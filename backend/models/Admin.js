const pool = require('../config/database');

class Admin {
  // Find admin by username
  static async findByUsername(username) {
    const [rows] = await pool.execute(
      'SELECT * FROM admins WHERE username = ?',
      [username]
    );
    return rows[0] || null;
  }

  // Get admin by ID
  static async getById(id) {
    const [rows] = await pool.execute(
      'SELECT id, nama, username, created_at FROM admins WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }
}

module.exports = Admin;