import React, { useState, useEffect } from 'react';
import { callApi } from '../api/api';

const OrderEditModal = ({ order, onClose, onSave, showMessage }) => {
    const [localOrder, setLocalOrder] = useState(JSON.parse(JSON.stringify(order)));
    const [newItem, setNewItem] = useState({ name: '', price: '', quantity: '' });

    const handleItemChange = (itemId, field, value) => {
        const updatedItems = localOrder.items.map(item =>
            item._id === itemId ? { ...item, [field]: value } : item
        );
        setLocalOrder({ ...localOrder, items: updatedItems });
    };

    const handleSaveItems = async () => {
        try {
            const savedOrder = await callApi(`/admin/orders/${order._id}`, 'PUT', { items: localOrder.items });
            onSave(savedOrder);
            showMessage('Order items updated.', 'success');
        } catch (error) {
            showMessage('Failed to update items.', 'error');
        }
    };

    const handleAddItem = () => {
        if (!newItem.name || !newItem.price || !newItem.quantity) {
            showMessage('Fill all fields.', 'error');
            return;
        }
        const updatedItems = [...localOrder.items, { ...newItem, _id: Date.now().toString() }];
        setLocalOrder({ ...localOrder, items: updatedItems });
        setNewItem({ name: '', price: '', quantity: '' });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8">
                <h3 className="text-xl font-bold mb-6">Edit Items: {localOrder.orderId}</h3>
                <div className="space-y-3 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                    {localOrder.items.map(item => (
                        <div key={item._id} className="flex gap-2 items-center bg-gray-50 p-2 rounded-lg">
                            <input type="text" value={item.name} onChange={e => handleItemChange(item._id, 'name', e.target.value)} className="flex-grow p-2 border rounded-lg text-sm" />
                            <input type="number" value={item.quantity} onChange={e => handleItemChange(item._id, 'quantity', e.target.value)} className="w-16 p-2 border rounded-lg text-sm text-center" />
                            <input type="number" value={item.price} onChange={e => handleItemChange(item._id, 'price', e.target.value)} className="w-20 p-2 border rounded-lg text-sm text-center" />
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-3 gap-2 p-3 bg-sky-50 rounded-xl mb-6">
                    <input type="text" placeholder="Name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="p-2 border rounded-lg text-sm" />
                    <input type="number" placeholder="Qty" value={newItem.quantity} onChange={e => setNewItem({...newItem, quantity: e.target.value})} className="p-2 border rounded-lg text-sm" />
                    <button onClick={handleAddItem} className="bg-sky-600 text-white rounded-lg text-sm font-bold">Add</button>
                </div>
                <div className="flex justify-end gap-3 border-t pt-6">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 font-bold">Cancel</button>
                    <button onClick={handleSaveItems} className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold shadow-md">Update All Items</button>
                </div>
            </div>
        </div>
    );
};

const AdminOrders = ({ showMessage }) => {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const orderStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const data = await callApi('/admin/orders');
            setOrders(data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateStatus = async (orderId, newStatus) => {
        try {
            await callApi(`/admin/orders/${orderId}/status`, 'PUT', { status: newStatus });
            showMessage(`Order marked as ${newStatus}`, 'success');
            fetchOrders();
        } catch (error) {
            showMessage('Failed to update status.', 'error');
        }
    };

    if (isLoading) return <div className="flex justify-center p-12"><i className="fas fa-spinner fa-spin text-4xl text-sky-500"></i></div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Order Management</h2>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-4 font-bold text-gray-700">Order ID</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Customer</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Amount</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Status</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {orders.map(order => (
                            <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-4 font-mono text-sm">{order.orderId}</td>
                                <td className="px-4 py-4">
                                    <p className="font-bold text-gray-800">{order.shippingAddress?.name || 'Guest'}</p>
                                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </td>
                                <td className="px-4 py-4 font-bold text-sky-700">₹{order.totalAmount}</td>
                                <td className="px-4 py-4">
                                    <select 
                                        value={order.status} 
                                        onChange={(e) => updateStatus(order._id, e.target.value)}
                                        className={`text-xs font-bold px-2 py-1 rounded-lg border outline-none ${
                                            order.status === 'Delivered' ? 'bg-green-50 border-green-200 text-green-600' :
                                            order.status === 'Cancelled' ? 'bg-red-50 border-red-200 text-red-600' :
                                            'bg-orange-50 border-orange-200 text-orange-600'
                                        }`}
                                    >
                                        {orderStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td className="px-4 py-4">
                                    <button onClick={() => setSelectedOrder(order)} className="text-sky-600 hover:text-sky-800 font-bold text-sm underline">Edit Items</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedOrder && (
                <OrderEditModal 
                    order={selectedOrder} 
                    onClose={() => setSelectedOrder(null)} 
                    onSave={() => { fetchOrders(); setSelectedOrder(null); }}
                    showMessage={showMessage}
                />
            )}
        </div>
    );
};

export default AdminOrders;
