const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

class WishlistController {
  // GET /api/wishlists?user_email=xxx
  static async index(req, res) {
    try {
      const { user_email } = req.query;

      if (!user_email) {
        return res.status(400).json({
          success: false,
          message: 'Parameter user_email wajib diisi',
        });
      }

      const items = await Wishlist.getByUser(user_email);

      res.json({
        success: true,
        message: 'Daftar wishlist berhasil diambil',
        data: items,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal mengambil wishlist',
        error: error.message,
      });
    }
  }

  // POST /api/wishlists
  static async store(req, res) {
    try {
      const { user_email, product_id } = req.body;

      if (!user_email || !product_id) {
        return res.status(400).json({
          success: false,
          message: 'Field user_email dan product_id wajib diisi',
        });
      }

      // Validasi produk ada
      const product = await Product.getById(product_id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan',
        });
      }

      const result = await Wishlist.add(user_email, product_id);

      if (result.status === 'exists') {
        return res.status(200).json({
          success: true,
          message: result.message,
          data: { already_exists: true },
        });
      }

      res.status(201).json({
        success: true,
        message: 'Produk berhasil ditambahkan ke wishlist',
        data: { id: result.id },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal menambahkan ke wishlist',
        error: error.message,
      });
    }
  }

  // DELETE /api/wishlists/:id?user_email=xxx
  static async destroy(req, res) {
    try {
      const { id } = req.params;
      const { user_email } = req.query;

      if (!user_email) {
        return res.status(400).json({
          success: false,
          message: 'Parameter user_email wajib diisi',
        });
      }

      const removed = await Wishlist.removeById(id, user_email);

      if (!removed) {
        return res.status(404).json({
          success: false,
          message: 'Item wishlist tidak ditemukan',
        });
      }

      res.json({
        success: true,
        message: 'Item wishlist berhasil dihapus',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus item wishlist',
        error: error.message,
      });
    }
  }

  // DELETE /api/wishlists/product/:product_id?user_email=xxx
  static async destroyByProduct(req, res) {
    try {
      const { product_id } = req.params;
      const { user_email } = req.query;

      if (!user_email) {
        return res.status(400).json({
          success: false,
          message: 'Parameter user_email wajib diisi',
        });
      }

      const removed = await Wishlist.remove(user_email, product_id);

      if (!removed) {
        return res.status(404).json({
          success: false,
          message: 'Item wishlist tidak ditemukan',
        });
      }

      res.json({
        success: true,
        message: 'Produk berhasil dihapus dari wishlist',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal menghapus produk dari wishlist',
        error: error.message,
      });
    }
  }

  // GET /api/wishlists/check?user_email=xxx&product_id=yyy
  static async check(req, res) {
    try {
      const { user_email, product_id } = req.query;

      if (!user_email || !product_id) {
        return res.status(400).json({
          success: false,
          message: 'Parameter user_email dan product_id wajib diisi',
        });
      }

      const exists = await Wishlist.exists(user_email, product_id);

      res.json({
        success: true,
        data: { is_wishlisted: exists },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal mengecek wishlist',
        error: error.message,
      });
    }
  }

  // GET /api/wishlists/count?user_email=xxx
  static async count(req, res) {
    try {
      const { user_email } = req.query;

      if (!user_email) {
        return res.status(400).json({
          success: false,
          message: 'Parameter user_email wajib diisi',
        });
      }

      const total = await Wishlist.count(user_email);

      res.json({
        success: true,
        data: { total },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal menghitung wishlist',
        error: error.message,
      });
    }
  }
}

module.exports = WishlistController;