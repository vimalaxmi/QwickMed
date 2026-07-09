import React, { useState } from 'react';
import AdminDashboard from './AdminDashboard';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';
import AdminUsers from './AdminUsers';

const AdminView = ({ isAuthenticated, showMessage }) => {
    const [activeTab, setActiveTab] = useState('dashboard');

    if (!isAuthenticated) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <h2 className="text-2xl font-bold text-red-600">Access Denied</h2>
                <p className="text-gray-600">Please log in as an administrator to access this page.</p>
            </div>
        );
    }

    const tabs = [
        { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-line' },
        { id: 'orders', label: 'Orders', icon: 'fa-shopping-basket' },
        { id: 'products', label: 'Products', icon: 'fa-pills' },
        { id: 'users', label: 'Users', icon: 'fa-users' },
    ];

    return (
        <div className="flex flex-col md:flex-row min-h-[80vh] gap-6 p-4">
            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-white rounded-2xl shadow-lg p-6 h-fit">
                <h2 className="text-xl font-bold text-sky-700 mb-8 border-b pb-4">Admin Panel</h2>
                <nav className="flex flex-col gap-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                                activeTab === tab.id
                                    ? 'bg-sky-500 text-white shadow-md'
                                    : 'text-gray-600 hover:bg-sky-50'
                            }`}
                        >
                            <i className={`fas ${tab.icon} w-5 text-center`}></i>
                            <span className="font-semibold">{tab.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-grow bg-white rounded-2xl shadow-lg p-6 overflow-hidden">
                {activeTab === 'dashboard' && <AdminDashboard showMessage={showMessage} />}
                {activeTab === 'orders' && <AdminOrders showMessage={showMessage} />}
                {activeTab === 'products' && <AdminProducts showMessage={showMessage} />}
                {activeTab === 'users' && <AdminUsers showMessage={showMessage} />}
            </main>
        </div>
    );
};

export default AdminView;
