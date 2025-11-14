import React, { useState, useEffect, useContext } from 'react';
import { getUsers, updateUser as apiUpdateUser, addUser as apiAddUser, deleteUser as apiDeleteUser } from '../services/mockApi';
import { User, Role } from '../types';
import { AuthContext } from '../App';
import AddUserModal from './AddUserModal';
import { UserPlusIcon, TrashIcon, InfoIcon, CloseIcon } from './icons/Icons';

type Notification = {
    message: string;
    type: 'success' | 'error' | 'warning';
};

const AdminPanel: React.FC = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
    const [notification, setNotification] = useState<Notification | null>(null);

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => {
                setNotification(null);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const fetchAllUsers = () => {
        setLoading(true);
        getUsers()
            .then(setUsers)
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchAllUsers();
    }, []);

    const handleRoleChange = async (user: User, newRole: Role) => {
        const updatedUser = { ...user, role: newRole };
        await apiUpdateUser(updatedUser);
        setUsers(prevUsers => prevUsers.map(u => u.id === user.id ? updatedUser : u));
    };
    
    const handleAddUser = async (newUserData: Omit<User, 'id' | 'avatar'>) => {
        try {
            await apiAddUser(newUserData);
            setNotification({ type: 'success', message: 'User added successfully.' });
            fetchAllUsers();
            setIsAddUserModalOpen(false);
        } catch (error) {
            setNotification({ type: 'error', message: String(error) });
        }
    };

    const handleDeleteUser = async (userId: number) => {
        if (currentUser?.id === userId) {
            setNotification({ type: 'warning', message: "You cannot delete your own account." });
            return;
        }
        if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            try {
                await apiDeleteUser(userId);
                setNotification({ type: 'success', message: "User deleted successfully." });
                fetchAllUsers();
            } catch (error) {
                setNotification({ type: 'error', message: String(error) });
            }
        }
    };
    
    const notificationStyles = {
        success: 'bg-green-100 text-green-800 border-green-300',
        error: 'bg-red-100 text-red-800 border-red-300',
        warning: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    };

    if (loading) {
        return <div className="flex justify-center items-center h-full"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-indigo-500"></div></div>;
    }

    return (
        <div className="container mx-auto">
            {notification && (
                <div className={`fixed top-5 right-5 z-50 p-4 rounded-lg shadow-lg flex items-center border ${notificationStyles[notification.type]}`}>
                    <InfoIcon className="w-5 h-5 mr-3" />
                    <span>{notification.message}</span>
                     <button onClick={() => setNotification(null)} className="ml-4 p-1 rounded-full hover:bg-black/10">
                        <CloseIcon className="w-4 h-4" />
                    </button>
                </div>
            )}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Admin Panel - User Management</h1>
                <button
                    onClick={() => setIsAddUserModalOpen(true)}
                    className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 shadow-sm">
                    <UserPlusIcon className="w-5 h-5 mr-2"/>
                    Add User
                </button>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
                <table className="min-w-full leading-normal">
                    <thead>
                        <tr>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">User</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Role</th>
                            <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 w-10 h-10">
                                            <img className="w-full h-full rounded-full" src={user.avatar} alt={user.name} />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-gray-900 whitespace-no-wrap">{user.name}</p>
                                            <p className="text-gray-600 whitespace-no-wrap text-xs">{user.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <span className={`relative inline-block px-3 py-1 font-semibold leading-tight rounded-full ${
                                        user.role === Role.ADMIN ? 'text-red-900 bg-red-200' : 'text-green-900 bg-green-200'
                                    }`}>
                                        <span className="relative">{user.role}</span>
                                    </span>
                                </td>
                                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                    <div className="flex items-center space-x-2">
                                        <select
                                            value={user.role}
                                            onChange={(e) => handleRoleChange(user, e.target.value as Role)}
                                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5"
                                        >
                                            <option value={Role.USER}>User</option>
                                            <option value={Role.ADMIN}>Admin</option>
                                        </select>
                                        <button
                                            onClick={() => handleDeleteUser(user.id)}
                                            className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                                            aria-label="Delete user"
                                        >
                                            <TrashIcon className="w-5 h-5"/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AddUserModal
                isOpen={isAddUserModalOpen}
                onClose={() => setIsAddUserModalOpen(false)}
                onSave={handleAddUser}
            />
        </div>
    );
};

export default AdminPanel;