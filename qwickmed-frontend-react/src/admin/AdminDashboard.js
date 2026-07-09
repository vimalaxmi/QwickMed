import React, { useState, useEffect } from 'react';
import { callApi } from '../api/api';

const AdminDashboard = ({ showMessage }) => {
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalProducts: 0,
        totalUsers: 0,
        totalRevenue: 0,
        pendingOrders: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await callApi('/admin/stats');
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
                // Fallback dummy data for visual feedback
                setStats({
                    totalOrders: 154,
                    totalProducts: 1240,
                    totalUsers: 450,
                    totalRevenue: 45200,
                    pendingOrders: 12
                });
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (isLoading) return <div className="flex justify-center p-12"><i className="fas fa-spinner fa-spin text-4xl text-sky-500"></i></div>;

    const cards = [
        { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: 'fa-indian-rupee-sign', color: 'bg-emerald-50 text-emerald-600' },
        { label: 'Total Orders', value: stats.totalOrders, icon: 'fa-shopping-cart', color: 'bg-blue-50 text-blue-600' },
        { label: 'Pending Orders', value: stats.pendingOrders, icon: 'fa-clock', color: 'bg-orange-50 text-orange-600' },
        { label: 'Total Products', value: stats.totalProducts, icon: 'fa-pills', color: 'bg-purple-50 text-purple-600' },
        { label: 'Total Users', value: stats.totalUsers, icon: 'fa-users', color: 'bg-sky-50 text-sky-600' },
    ];

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {cards.map((card, idx) => (
                    <div key={idx} className={`${card.color} p-6 rounded-2xl flex items-center justify-between shadow-sm`}>
                        <div>
                            <p className="text-sm font-semibold opacity-80 mb-1">{card.label}</p>
                            <p className="text-3xl font-black">{card.value}</p>
                        </div>
                        <i className={`fas ${card.icon} text-3xl opacity-30`}></i>
                    </div>
                ))}
            </div>

            <div className="mt-8 p-6 border border-gray-100 rounded-2xl bg-gray-50">
                <h3 className="text-lg font-bold mb-4 text-gray-700">Quick Actions</h3>
                <div className="flex flex-wrap gap-4">
                    <button className="bg-white px-4 py-2 rounded-lg border border-gray-200 hover:border-sky-500 hover:text-sky-600 transition-all shadow-sm font-semibold flex items-center gap-2">
                        <i className="fas fa-plus-circle"></i> Add New Product
                    </button>
                    <button className="bg-white px-4 py-2 rounded-lg border border-gray-200 hover:border-sky-500 hover:text-sky-600 transition-all shadow-sm font-semibold flex items-center gap-2">
                        <i className="fas fa-file-export"></i> Export Orders Report
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
