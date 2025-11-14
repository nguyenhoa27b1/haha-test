import React, { useState } from 'react';
import { User, Role } from '../types';
import { CloseIcon } from './icons/Icons';

interface AddUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (newUser: Omit<User, 'id' | 'avatar'>) => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<Role>(Role.USER);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim()) {
            setError('Name and email are required.');
            return;
        }
        setError('');
        onSave({ name, email, role });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-md flex flex-col border border-gray-200" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-5 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900">Add New User</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <CloseIcon className="w-6 h-6 text-gray-500" />
                    </button>
                </div>
                
                <form id="add-user-form" onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input 
                            type="text" 
                            id="name" 
                            value={name} 
                            onChange={e => setName(e.target.value)} 
                            required 
                            className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input 
                            type="email" 
                            id="email" 
                            value={email} 
                            onChange={e => setEmail(e.target.value)} 
                            required 
                            className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                        <select 
                            id="role" 
                            value={role} 
                            onChange={e => setRole(e.target.value as Role)} 
                            className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value={Role.USER}>User</option>
                            <option value={Role.ADMIN}>Admin</option>
                        </select>
                    </div>
                    {error && <p className="text-red-600 text-sm">{error}</p>}
                </form>

                <div className="p-5 border-t border-gray-200 bg-gray-50 flex justify-end space-x-4">
                    <button type="button" onClick={onClose} className="py-2 px-4 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 font-semibold rounded-lg transition-colors">Cancel</button>
                    <button type="submit" form="add-user-form" className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors shadow-sm">Add User</button>
                </div>
            </div>
        </div>
    );
};

export default AddUserModal;