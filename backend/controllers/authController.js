const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

class AuthController {
  // POST /api/login
  static async login(req, res) {
    try {
      const { username, password } = req.body;

      // Validasi input
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username dan password wajib diisi',
        });
      }

      // Cari admin berdasarkan username
      const admin = await Admin.findByUsername(username);

      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Username atau password salah',
        });
      }

      // Verifikasi password menggunakan bcrypt
      const isPasswordValid = await bcrypt.compare(password, admin.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Username atau password salah',
        });
      }

      // Login berhasil - kembalikan data admin (tanpa password)
      res.json({
        success: true,
        message: 'Login berhasil',
        data: {
          id: admin.id,
          nama: admin.nama,
          username: admin.username,
          created_at: admin.created_at,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan server',
        error: error.message,
      });
    }
  }
}

module.exports = AuthController;