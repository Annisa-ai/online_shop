const express = require('express');
const router = express.Router();

const productRoutes = require('./products');
const orderRoutes = require('./orders');
const authRoutes = require('./auth');
const categoryRoutes = require('./categories');
const wishlistRoutes = require('./wishlists');
const CheckoutController = require('../controllers/checkoutController');

router.get('/', (req, res) => {
  res.json({ message: 'API Online Shop Running' });
});

router.use('/api', authRoutes);
router.use('/api/products', productRoutes);
router.use('/api/orders', orderRoutes);
router.use('/api/categories', categoryRoutes);
router.use('/api/wishlists', wishlistRoutes);
router.post('/api/checkout', CheckoutController.checkout);

module.exports = router;
