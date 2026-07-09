// functions/routes/productRoutes.js
console.log('--- Loading productRoutes.js ---');
const express = require('express');
const router = express.Router();
const {
    getProducts,
} = require('../controllers/productController');

// @route   GET /api/products
router.get('/', getProducts);

module.exports = router;