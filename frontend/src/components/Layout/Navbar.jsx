import React from 'react';
import { Link } from 'react-router-dom';
import { Bars3Icon, BellIcon, UserCircleIcon, SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useApp } from '../../context/AppContext';

const Navbar = () => {
  const { sidebarOpen, setSidebarOpen, theme, toggleTheme } = useApp();

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Bars3Icon className="w-6 h-6 text-gray-600" />
          </button>
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-600 to-primary-800 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">₹</span>
            </div>
            <div>
              <h1 className="font-bold text-gray-800">Smart Pricing Engine</h1>
              <p className="text-xs text-gray-500">Dynamic Revenue Optimization</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {theme === 'light' ? (
              <MoonIcon className="w-5 h-5 text-gray-600" />
            ) : (
              <SunIcon className="w-5 h-5 text-gray-600" />
            )}
          </button>
          
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
            <BellIcon className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <UserCircleIcon className="w-8 h-8 text-gray-600" />
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-700">Admin User</p>
              <p className="text-xs text-gray-500">admin@smartpricing.com</p>
            </div>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;