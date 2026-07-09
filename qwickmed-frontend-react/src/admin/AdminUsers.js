import React, { useState, useEffect } from 'react';
import { callApi } from '../api/api';

const AdminUsers = ({ showMessage }) => {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const data = await callApi('/admin/users');
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const toggleAdmin = async (user) => {
        try {
            await callApi(`/admin/users/${user._id}/toggle-admin`, 'PUT');
            showMessage(`${user.name}'s admin status updated.`, 'success');
            fetchUsers();
        } catch (error) {
            showMessage('Failed to update admin status.', 'error');
        }
    };

    if (isLoading) return <div className="flex justify-center p-12"><i className="fas fa-spinner fa-spin text-4xl text-sky-500"></i></div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-4 font-bold text-gray-700">User</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Mobile</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Role</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Joined</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {users.map(user => (
                            <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center font-bold">
                                            {user.name.charAt(0)}
                                        </div>
                                        <p className="font-bold text-gray-800">{user.name}</p>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-600">{user.mobile}</td>
                                <td className="px-4 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.isAdmin ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                        {user.isAdmin ? 'Administrator' : 'Customer'}
                                    </span>
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="px-4 py-4">
                                    <button 
                                        onClick={() => toggleAdmin(user)}
                                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                                            user.isAdmin 
                                            ? 'border-red-200 text-red-600 hover:bg-red-50' 
                                            : 'border-sky-200 text-sky-600 hover:bg-sky-50'
                                        }`}
                                    >
                                        {user.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
