const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productController');
const upload = require('../middleware/upload');

// GET /api/products - Ambil semua produk
router.get('/', ProductController.getAll);

// GET /api/products/:id - Ambil produk berdasarkan ID
router.get('/:id', ProductController.getById);

// POST /api/products - Tambah produk baru (dengan upload gambar)
router.post('/', (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'Ukuran file maksimal 2 MB' });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
}, ProductController.create);

// PUT /api/products/:id - Update produk (dengan upload gambar)
router.put('/:id', (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'Ukuran file maksimal 2 MB' });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
}, ProductController.update);

// DELETE /api/products/:id - Hapus produk
router.delete('/:id', ProductController.delete);

module.exports = router;
