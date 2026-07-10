const Product = require('../models/Product');

class ProductController {
  // GET /api/products
  static async getAll(req, res) {
    try {
      const products = await Product.getAll();
      res.json({
        success: true,
        data: products,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil data produk',
        error: error.message,
      });
    }
  }

  // GET /api/products/:id
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.getById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan',
        });
      }

      res.json({
        success: true,
        data: product,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil detail produk',
        error: error.message,
      });
    }
  }

  // POST /api/products
  static async create(req, res) {
    try {
      const { category_id, name, price, stock, description } = req.body;

      // Validasi field wajib
      if (!category_id || !name || !price) {
        return res.status(400).json({
          success: false,
          message: 'Field category_id, name, dan price wajib diisi',
        });
      }

      if (isNaN(price) || price <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Harga harus berupa angka positif',
        });
      }

      // Jika ada file yang diupload, simpan path-nya
      let image = null;
      if (req.file) {
        image = '/uploads/' + req.file.filename;
      }

      const product = await Product.create({
        category_id,
        name,
        price,
        stock: stock || 0,
        description,
        image,
      });

      res.status(201).json({
        success: true,
        message: 'Produk berhasil ditambahkan',
        data: product,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal menambahkan produk',
        error: error.message,
      });
    }
  }

  // PUT /api/products/:id
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { category_id, name, price, stock, description } = req.body;

      // Cek apakah produk ada
      const existingProduct = await Product.getById(id);
      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan',
        });
      }

      // Validasi price jika dikirim
      if (price !== undefined && (isNaN(price) || price <= 0)) {
        return res.status(400).json({
          success: false,
          message: 'Harga harus berupa angka positif',
        });
      }

      // Jika ada file baru yang diupload, simpan path-nya
      let image = existingProduct.image;
      if (req.file) {
        image = '/uploads/' + req.file.filename;
      }

      const product = await Product.update(id, {
        category_id,
        name,
        price,
        stock,
        description,
        image,
      });

      res.json({
        success: true,
        message: 'Produk berhasil diperbarui',
        data: product,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal memperbarui produk',
        error: error.message,
      });
    }
  }

  // DELETE /api/products/:id
  static async delete(req, res) {
    try {
      const { id } = req.params;

      const existingProduct = await Product.getById(id);
      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan',
        });
      }

      await Product.delete(id);

      res.json({
        success: true,
        message: 'Produk berhasil dihapus',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus produk',
        error: error.message,
      });
    }
  }
}

module.exports = ProductController;