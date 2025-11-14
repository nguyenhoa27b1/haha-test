import React from 'react';
import { User, Role } from '../types';
import { DashboardIcon, AdminPanelIcon, AppIcon, ScoreIcon } from './icons/Icons';
import { Page } from '../App';

interface SidebarProps {
  user: User;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, currentPage, setCurrentPage }) => {
  const navItems = [
    { name: 'Dashboard', icon: DashboardIcon, page: 'dashboard', roles: [Role.ADMIN, Role.USER] },
    { name: 'Monthly Score', icon: ScoreIcon, page: 'monthly-score', roles: [Role.ADMIN, Role.USER] },
    { name: 'Admin Panel', icon: AdminPanelIcon, page: 'admin', roles: [Role.ADMIN] },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
      <div className="h-16 flex items-center justify-center px-4 border-b border-gray-200">
        <AppIcon className="w-8 h-8 text-indigo-500 mr-2" />
        <h1 className="text-xl font-bold text-gray-800">TaskMaster AI</h1>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map(item =>
          item.roles.includes(user.role) && (
            <button
              key={item.name}
              onClick={() => setCurrentPage(item.page as Page)}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                currentPage === item.page
                  ? 'bg-indigo-500 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.name}
            </button>
          )
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;