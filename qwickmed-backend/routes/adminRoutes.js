const express = require('express');
const router = express.Router();
const { 
    getStats, 
    getProducts, 
    createProduct, 
    updateProduct, 
    deleteProduct,
    getOrders,
    updateOrderStatus,
    updateOrder,
    getUsers,
    toggleAdmin
} = require('../controllers/adminController');
// Note: In a real app, you'd add authMiddleware here. 
// For now, keeping it simple as per project structure.

router.get('/stats', getStats);
router.get('/products', getProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id', updateOrder);
router.get('/users', getUsers);
router.put('/users/:id/toggle-admin', toggleAdmin);

module.exports = router;
