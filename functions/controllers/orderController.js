const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');

/**
 * @desc    Create a new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = asyncHandler(async (req, res) => {
    const {
        orderItems,
        shippingAddress,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
        res.status(400);
        throw new Error('No order items provided');
    }

    const order = new Order({
        orderItems: orderItems.map(item => ({
            ...item,
            product: item.productId, // Ensure mapping from frontend's productId
        })),
        user: req.user._id, // From 'protect' middleware
        shippingAddress,
        paymentMethod: 'Cash on Delivery', // Default payment method
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        isPaid: false, // Default to not paid
        orderStatus: 'Processing', // Initial status
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
});

/**
 * @desc    Get orders for the logged-in user
 * @route   GET /api/orders/myorders
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
});

/**
 * @desc    Get an order by its ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate(
        'user',
        'name email mobile'
    );

    if (order) {
        // Optional: Check if the user is an admin or the owner of the order
        if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            res.status(401);
            throw new Error('Not authorized to view this order');
        }
        res.json(order);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});


// --- Admin-only controllers ---

/**
 * @desc    Get all orders
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
    res.json(orders);
});

/**
 * @desc    Update an order's status
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.orderStatus = req.body.orderStatus || order.orderStatus;

        // If status is 'Delivered', you might want to mark it as paid
        if (req.body.orderStatus === 'Delivered') {
            order.isPaid = true;
            order.paidAt = Date.now();
            order.deliveredAt = Date.now();
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});


module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    getOrders,
    updateOrderStatus,
};
