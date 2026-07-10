const Category = require('../models/Category');

class CategoryController {
  static async getAll(req, res) {
    try {
      const categories = await Category.getAll();
      res.json({ success: true, data: categories });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Gagal mengambil data kategori', error: error.message });
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;
      const category = await Category.getById(id);
      if (!category) return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
      res.json({ success: true, data: category });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Gagal mengambil detail kategori', error: error.message });
    }
  }

  static async create(req, res) {
    try {
      const { name, description } = req.body;
      if (!name) return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi' });
      const category = await Category.create({ name, description });
      res.status(201).json({ success: true, message: 'Kategori berhasil ditambahkan', data: category });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Gagal menambahkan kategori', error: error.message });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description } = req.body;
      const existing = await Category.getById(id);
      if (!existing) return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
      const category = await Category.update(id, { name, description });
      res.json({ success: true, message: 'Kategori berhasil diperbarui', data: category });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Gagal memperbarui kategori', error: error.message });
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      const existing = await Category.getById(id);
      if (!existing) return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
      await Category.delete(id);
      res.json({ success: true, message: 'Kategori berhasil dihapus' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Gagal menghapus kategori', error: error.message });
    }
  }
}

module.exports = CategoryController;