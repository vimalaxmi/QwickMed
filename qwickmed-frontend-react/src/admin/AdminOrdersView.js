import React, { useState, useEffect } from 'react';
import { callApi } from '../api/api';

const OrderEditModal = ({ order, onClose, onSave, showMessage }) => {
    const [localOrder, setLocalOrder] = useState(JSON.parse(JSON.stringify(order)));
    const [newItem, setNewItem] = useState({ name: '', price: '', quantity: '' });

    const handleItemChange = async (itemId, field, value) => {
        const updatedItems = localOrder.items.map(item =>
            item._id === itemId ? { ...item, [field]: value } : item
        );
        const updatedOrder = { ...localOrder, items: updatedItems };
        setLocalOrder(updatedOrder);

        // Debounced save or save on blur would be ideal, for now we save on change
        try {
            const savedOrder = await callApi(`/admin/orders/${order._id}/items/${itemId}`, 'PUT', { [field]: value });
            onSave(savedOrder); // Update parent state
            showMessage('Item updated.', 'success');
        } catch (error) {
            showMessage(error.message || 'Failed to update item.', 'error');
            // Optionally revert state
        }
    };

    const handleAddItem = async () => {
        if (!newItem.name || !newItem.price || !newItem.quantity) {
            showMessage('Please fill all fields for the new item.', 'error');
            return;
        }
        try {
            const updatedOrder = await callApi(`/admin/orders/${order._id}/items`, 'POST', newItem);
            setLocalOrder(updatedOrder);
            onSave(updatedOrder); // Update parent state
            setNewItem({ name: '', price: '', quantity: '' }); // Reset form
            showMessage('Item added successfully.', 'success');
        } catch (error) {
            showMessage(error.message || 'Failed to add item.', 'error');
        }
    };

    const handleRemoveItem = async (itemId) => {
        try {
            const updatedOrder = await callApi(`/admin/orders/${order._id}/items/${itemId}`, 'DELETE');
            setLocalOrder(updatedOrder);
            onSave(updatedOrder); // Update parent state
            showMessage('Item removed successfully.', 'success');
        } catch (error) {
            showMessage(error.message || 'Failed to remove item.', 'error');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-3xl">
                <h3 className="text-2xl font-bold mb-4">Edit Order: {localOrder.orderId}</h3>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                    {localOrder.items.map(item => (
                        <div key={item._id} className="flex items-center space-x-2 p-2 border rounded">
                            <span className="flex-grow">{item.name}</span>
                            <input type="number" value={item.quantity} onChange={e => handleItemChange(item._id, 'quantity', e.target.value)} className="w-20 p-1 border rounded" placeholder="Qty" />
                            <input type="number" value={item.price} onChange={e => handleItemChange(item._id, 'price', e.target.value)} className="w-24 p-1 border rounded" placeholder="Price" />
                            <button onClick={() => handleRemoveItem(item._id)} className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">&times;</button>
                        </div>
                    ))}
                    <div className="flex items-center space-x-2 p-2 border-t">
                        <input type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} className="flex-grow p-1 border rounded" placeholder="New Item Name" />
                        <input type="number" value={newItem.quantity} onChange={e => setNewItem({ ...newItem, quantity: e.target.value })} className="w-20 p-1 border rounded" placeholder="Qty" />
                        <input type="number" value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} className="w-24 p-1 border rounded" placeholder="Price" />
                        <button onClick={handleAddItem} className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600">Add</button>
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">Close</button>
                </div>
            </div>
        </div>
    );
};

const AdminOrdersView = ({ showMessage, isAuthenticated }) => {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    // Define possible order statuses from your backend Order model enum
    const orderStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    useEffect(() => {
        if (!isAuthenticated) {
            setIsLoading(false);
            return;
        }

        const fetchOrders = async () => {
            setIsLoading(true);
            try {
                const data = await callApi('/admin/orders');
                if (Array.isArray(data)) {
                    setOrders(data);
                } else {
                    setOrders([]);
                    console.warn("Received non-array data for orders:", data);
                    showMessage('Failed to load orders or received unexpected data.', 'error');
                }
            } catch (error) {
                showMessage(error.message || 'Failed to fetch orders.', 'error');
            } finally {
                setIsLoading(false);
            }
        };

        fetchOrders();
    }, [showMessage, isAuthenticated]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            // Call the backend API to update the status
            const updatedOrder = await callApi(`/admin/orders/${orderId}`, 'PUT', { status: newStatus });
            // Update state with the response from the server
            setOrders(prevOrders => prevOrders.map(o => o._id === orderId ? updatedOrder : o));
            showMessage(`Order ${orderId} status updated to ${newStatus}.`, 'success');
        } catch (error) {
            showMessage(error.message || `Failed to update status for order ${orderId}.`, 'error');
        }
    };

    const openEditModal = (order) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    const handleSaveOrder = (updatedOrder) => {
        setOrders(prevOrders => prevOrders.map(o => o._id === updatedOrder._id ? updatedOrder : o));
    };

    if (isLoading) {
        return <div className="text-center p-10">Loading orders...</div>;
    }

    if (!isAuthenticated) {
        return <div className="text-center p-10 text-red-500">You are not authorized to view this page.</div>;
    }

    if (orders.length === 0) {
        return <div className="text-center p-10">No orders found.</div>;
    }

    return (
        <section id="admin-orders" className="page bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Admin - All Orders</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border">
                    <thead className="bg-gray-200">
                        <tr>
                            <th className="py-2 px-4 border-b">Order ID</th>
                            <th className="py-2 px-4 border-b">Date</th>
                            <th className="py-2 px-4 border-b">Customer</th>
                            <th className="py-2 px-4 border-b text-right">Total</th>
                            <th className="py-2 px-4 border-b">Status (Change)</th>
                            <th className="py-2 px-4 border-b">Actions</th>
                            <th className="py-2 px-4 border-b">Items</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order._id} className="hover:bg-gray-100">
                                <td className="py-2 px-4 border-b">{order.orderId}</td>
                                <td className="py-2 px-4 border-b">{new Date(order.createdAt).toLocaleDateString()}</td>
                                <td className="py-2 px-4 border-b">{order.user ? `${order.user.name} (${order.user.mobile})` : 'N/A'}</td>
                                <td className="py-2 px-4 border-b text-right">₹{(order.total || 0).toFixed(2)}</td>
                                <td className="py-2 px-4 border-b">
                                    <select
                                        value={order.status}
                                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                        className="p-1 border rounded-md bg-white"
                                    >
                                        {orderStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                                    </select>
                                </td>
                                <td className="py-2 px-4 border-b">
                                    <button onClick={() => openEditModal(order)} className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600">
                                        Manage
                                    </button>
                                </td>
                                <td className="py-2 px-4 border-b">{order.items.reduce((acc, item) => acc + item.quantity, 0)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && selectedOrder && (
                <OrderEditModal
                    order={selectedOrder}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveOrder}
                    showMessage={showMessage}
                />
            )}
        </section>
    );
};

export default AdminOrdersView;