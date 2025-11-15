import React from 'react';
import { Search, Plus, LogOut, User } from 'lucide-react';
import { useDatabase } from '../../contexts/DatabaseContext';

function TopBar({ activeTab, globalSearch, setGlobalSearch, onNewQuotation, onLogout }) {
  const { isOnline, userProfile, currentUser } = useDatabase();

  const getPageTitle = () => {
    const titles = {
      dashboard: 'Dashboard',
      quotation: 'Create Quotation',
      inventory: 'Inventory Management',
      customers: 'Customer Management',
      payment: 'Payment Links',
      settings: 'Settings'
    };
    return titles[activeTab] || 'Dashboard';
  };

  const getPageSubtitle = () => {
    const userName = userProfile?.displayName || currentUser?.email || 'User';
    return `Welcome, ${userName}`;
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            {getPageTitle()}
          </h2>
          <p className="text-sm text-gray-500">
            {getPageSubtitle()}
          </p>
        </div>

        <div className="flex items-center space-x-4">
          {/* Global Search */}
          <div className="relative">
            <Search
              className="absolute left-3 top-2.5 text-gray-400"
              size={20}
            />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search quotations, customers..."
              className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent form-input"
            />
          </div>

          {/* Quick Actions */}
          <button
            onClick={onNewQuotation}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 btn-primary"
          >
            <Plus size={20} />
            <span>New Quotation</span>
          </button>

          {/* User Info and Logout */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </div>

            <button
              onClick={onLogout}
              className="flex items-center space-x-2 p-2 text-gray-600 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <User size={16} />
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default TopBar;
