const express = require('express');
const router = express.Router();
const WishlistController = require('../controllers/wishlistController');

// GET /api/wishlists?user_email=xxx
router.get('/', WishlistController.index);

// GET /api/wishlists/check?user_email=xxx&product_id=yyy
router.get('/check', WishlistController.check);

// GET /api/wishlists/count?user_email=xxx
router.get('/count', WishlistController.count);

// POST /api/wishlists
router.post('/', WishlistController.store);

// DELETE /api/wishlists/:id?user_email=xxx
router.delete('/:id', WishlistController.destroy);

// DELETE /api/wishlists/product/:product_id?user_email=xxx
router.delete('/product/:product_id', WishlistController.destroyByProduct);

module.exports = router;