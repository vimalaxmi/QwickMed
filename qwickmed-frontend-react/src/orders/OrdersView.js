// src/orders/OrdersView.js
import React, { useState, useEffect } from 'react';
import { callApi } from '../api/api'; // Import callApi

const OrdersView = ({ isAuthenticated }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            if (!isAuthenticated) {
                setError('Please log in to view your orders.');
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const fetchedOrders = await callApi('/orders', 'GET');
                setOrders(fetchedOrders || []);
            } catch (err) {
                console.error('Error fetching orders:', err);
                setError('Failed to load orders. Please ensure the backend server is running.');
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [isAuthenticated]);

    return (
        <section id="orders" className="page bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Your Orders</h2>
            <p className="text-center text-gray-700 text-lg mb-6">View the status and details of all your past and current orders. Each order card provides a summary of your purchase.</p>
            <div id="order-list" className="space-y-6">
                {loading && <p className="text-center text-gray-600 text-lg">Loading orders...</p>}
                {error && <p className="text-center text-red-600 text-lg">{error}</p>}
                {!loading && !error && orders.length === 0 && (
                    <p className="text-center text-gray-600 text-lg">You have no past orders.</p>
                )}
                {!loading && !error && orders.length > 0 && (
                    orders.map(order => (
                        <div key={order._id} className="bg-gray-50 p-6 rounded-lg shadow-md mb-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-2xl font-bold text-teal-700">Order ID: {order.orderId}</h3>
                                <span className={`text-lg font-semibold ${order.status === 'Paid' ? 'text-green-600' : 'text-blue-600'}`}>{order.status}</span>
                            </div>
                            <p className="text-gray-700 mb-2">Order Date: {new Date(order.orderDate).toLocaleString('en-IN')}</p>
                            <p className="text-700 mb-4">Total: <span className="font-bold text-emerald-700">₹{order.total.toFixed(2)}</span></p>
                            <div className="border-t border-gray-200 pt-4">
                                <h4 className="text-xl font-semibold text-gray-800 mb-2">Items:</h4>
                                <ul className="list-disc list-inside space-y-1 text-gray-600">
                                    {order.items.map((item, idx) => (
                                        <li key={idx}>{item.name} (x{item.quantity}) - ₹{(item.price * item.quantity).toFixed(2)}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
};

export default OrdersView;
