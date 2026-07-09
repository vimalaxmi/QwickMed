// routes/productRoutes.js
console.log("!!! PRODUCT ROUTES LOADED !!!");
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/', productController.getAllProducts);
router.get('/suggestions', productController.getSuggestions);
router.get('/images/available', productController.getAvailableProductImages);
router.post('/batch/auto-link-images', productController.autoLinkProductImages);
router.get('/:id/substitutes', productController.getSubstitutes);
router.get('/:id/find-image-match', productController.findImageMatch);
router.put('/:id/link-image', productController.linkProductImage);
router.get('/:id', productController.getProductById);

module.exports = router;
