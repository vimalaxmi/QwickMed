const express = require('express');
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getOrderById,
    getOrders,
    updateOrderStatus,
} = require('../controllers/orderController');

const { protect, isAdmin } = require('../middleware/authMiddleware'); // Corrected import

// This route handles creating a new order (for users) and fetching all orders (for admins).
router.route('/')
    .post(protect, createOrder)
    .get(protect, isAdmin, getOrders); // Corrected usage

// This route is for a logged-in user to retrieve their own order history.
router.route('/myorders').get(protect, getMyOrders);

// These routes handle actions on a specific order by its ID.
router.route('/:id')
    .get(protect, getOrderById);

router.route('/:id/status')
    .put(protect, isAdmin, updateOrderStatus); // Corrected usage

module.exports = router;
