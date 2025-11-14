import React, { useContext } from 'react';
import { User } from '../types';
import { AuthContext } from '../App';
import { LogoutIcon } from './icons/Icons';

interface HeaderProps {
  user: User;
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  const { logout } = useContext(AuthContext);

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-end px-6 flex-shrink-0">
      <div className="flex items-center">
        <div className="text-right mr-4">
          <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
          <p className="text-xs text-gray-500">{user.email}</p>
        </div>
        <img className="h-10 w-10 rounded-full object-cover" src={user.avatar} alt="User avatar" />
        <button
          onClick={logout}
          className="ml-4 p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500"
          aria-label="Logout"
        >
          <LogoutIcon className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};

export default Header;