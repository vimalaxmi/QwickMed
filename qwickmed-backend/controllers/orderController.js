// controllers/orderController.js
const Order = require('../models/Order');
const Product = require('../models/Product'); // Assuming you might need product details

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private (should be authenticated)
exports.createOrder = async (req, res) => {
    try {
        // In a real app, you'd get userId from authentication middleware (e.g., req.user.id)
        const userId = req.body.userId || null; // Frontend might send userId after login
        const { items, total, prescriptionUrl } = req.body;

        if (!items || items.length === 0 || !total) {
            return res.status(400).json({ success: false, message: 'Order must contain items and a total.' });
        }

        // Generate a unique order ID
        const generatedOrderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // Create new order
        const newOrder = new Order({
            userId,
            orderId: generatedOrderId,
            items,
            total,
            prescriptionUrl,
            status: 'Processing', // Default status
            estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN') // Example: 3 days from now
        });

        await newOrder.save();

        res.status(201).json({ success: true, message: 'Order placed successfully!', order: newOrder });

    } catch (error) {
        console.error('Error creating order:', error.message);
        res.status(500).json({ success: false, message: 'Server error creating order.' });
    }
};

// @desc    Get all orders for a user (or all orders if admin)
// @route   GET /api/orders
// @access  Private (should be authenticated)
exports.getOrders = async (req, res) => {
    try {
        // In a real app, you'd filter by userId if the user is not an admin
        // const orders = await Order.find({ userId: req.user.id }).sort({ orderDate: -1 });
        const orders = await Order.find({}).sort({ orderDate: -1 }); // Fetch all for simplicity

        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching orders.' });
    }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:orderId
// @access  Public (or private based on requirements)
exports.getOrderByOrderId = async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.orderId });

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        // Optional: In a real app, ensure this order belongs to the logged-in user
        // if (order.userId.toString() !== req.user.id && !req.user.isAdmin) {
        //     return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
        // }

        res.json({ success: true, order });
    } catch (error) {
        console.error('Error fetching order by ID:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching order.' });
    }
};