const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');

// GET /api/orders - Ambil semua pesanan
router.get('/', OrderController.getAll);

// GET /api/orders/:id - Ambil pesanan berdasarkan ID
router.get('/:id', OrderController.getById);

// POST /api/orders - Tambah pesanan baru
router.post('/', OrderController.create);

// PUT /api/orders/:id - Update pesanan
router.put('/:id', OrderController.update);

// DELETE /api/orders/:id - Hapus pesanan
router.delete('/:id', OrderController.delete);

module.exports = router;