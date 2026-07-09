// functions/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const {
    getAllOrders,
    updateOrder,
    addOrderItem,
    updateOrderItem,
    removeOrderItem,
    deleteOrder // Import the new deleteOrder function
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// Protect all admin routes, ensuring the user is both authenticated and an admin
router.use(protect, admin);

// --- Order Management Routes (Admin) ---
router.route('/orders')
    .get(getAllOrders);
router.route('/orders/:id')
    .put(updateOrder) // General purpose update for status, date, etc.
    .delete(deleteOrder); // New route for deleting an entire order

// --- Order Item Management Routes ---
router.route('/orders/:id/items').post(addOrderItem);
router.route('/orders/:orderId/items/:itemId')
    .put(updateOrderItem)
    .delete(removeOrderItem);

module.exports = router;