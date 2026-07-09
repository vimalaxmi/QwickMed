// functions/controllers/adminController.js
const Order = require('../models/Order');
const User = require('../models/User'); // Import User model for population
 
// Helper function to recalculate order total
const recalculateOrderTotal = (items = []) => {
    return items.reduce((acc, item) => acc + (Number(item.price) * Number(item.quantity)), 0);
};
/**
 * @desc    Get all orders from all users
 * @route   GET /api/admin/orders
 * @access  Private/Admin
 */
exports.getAllOrders = async (req, res) => {
    try {
        // Fetch all orders and populate user's name and mobile for display
        const orders = await Order.find({}).populate('user', 'name mobile').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({ message: 'Server error while fetching orders.' });
    }
};

/** 
 * @desc    Update an order's details (status, date, etc.)
 * @route   PUT /api/admin/orders/:id
 * @access  Private/Admin
 */
exports.updateOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            // Update status if provided
            if (req.body.status) {
                order.status = req.body.status;
            }
            // Update date if provided
            if (req.body.createdAt) {
                order.createdAt = req.body.createdAt;
            }
            
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Error updating order:', error);
        res.status(500).json({ message: 'Server error while updating order.' });
    }
};

/**
 * @desc    Add an item to an order
 * @route   POST /api/admin/orders/:id/items
 * @access  Private/Admin
 */
exports.addOrderItem = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const { productId, name, price, quantity } = req.body;
        if (!name || !price || !quantity) {
            return res.status(400).json({ message: 'Missing required item fields (name, price, quantity).' });
        }

        const newItem = {
            productId: productId || null, // Can be null for manual entries
            name,
            price: Number(price),
            quantity: Number(quantity)
        };

        order.items.push(newItem);
        order.totalPrice = recalculateOrderTotal(order.items);

        const updatedOrder = await order.save();
        res.status(201).json(updatedOrder);

    } catch (error) {
        console.error('Error adding item to order:', error);
        res.status(500).json({ message: 'Server error while adding item to order.' });
    }
};

/**
 * @desc    Update an item in an order
 * @route   PUT /api/admin/orders/:orderId/items/:itemId
 * @access  Private/Admin
 */
exports.updateOrderItem = async (req, res) => {
    try {
        const { orderId, itemId } = req.params;
        const { price, quantity } = req.body;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const item = order.items.id(itemId);
        if (!item) {
            return res.status(404).json({ message: 'Item not found in order' });
        }

        if (price !== undefined) item.price = Number(price);
        if (quantity !== undefined) item.quantity = Number(quantity);

        order.totalPrice = recalculateOrderTotal(order.items);
        
        const updatedOrder = await order.save();
        res.json(updatedOrder);

    } catch (error) {
        console.error('Error updating order item:', error);
        res.status(500).json({ message: 'Server error while updating order item.' });
    }
};

/**
 * @desc    Remove an item from an order
 * @route   DELETE /api/admin/orders/:orderId/items/:itemId
 * @access  Private/Admin
 */
exports.removeOrderItem = async (req, res) => {
    try {
        const { orderId, itemId } = req.params;
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const item = order.items.id(itemId);
        if (!item) {
            return res.status(404).json({ message: 'Item not found in order' });
        }

        item.remove(); // Mongoose sub-document remove method
        order.totalPrice = recalculateOrderTotal(order.items);

        const updatedOrder = await order.save();
        res.json(updatedOrder);

    } catch (error) {
        console.error('Error removing order item:', error);
        res.status(500).json({ message: 'Server error while removing order item.' });
    }
};

/**
 * @desc    Delete an entire order
 * @route   DELETE /api/admin/orders/:id
 * @access  Private/Admin
 */
exports.deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        await order.deleteOne(); // Use deleteOne() on the document instance
        res.status(200).json({ message: 'Order removed successfully.' });
    } catch (error) {
        console.error('Error deleting order:', error);
        res.status(500).json({ message: 'Server error while deleting order.' });
    }
};
