import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ChartBarIcon,
  CurrencyDollarIcon,
  BuildingStorefrontIcon,
  BeakerIcon,
  DocumentChartBarIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';
import { useApp } from '../../context/AppContext';

const navigation = [
  { name: 'Dashboard', href: '/', icon: ChartBarIcon },
  { name: 'Pricing Optimizer', href: '/pricing', icon: CurrencyDollarIcon },
  { name: 'Demand Forecast', href: '/demand', icon: ChartBarIcon },
  { name: 'Competitor Analysis', href: '/competitors', icon: BuildingStorefrontIcon },
  { name: 'Revenue Simulation', href: '/simulation', icon: BeakerIcon },
  { name: 'Reports', href: '/reports', icon: DocumentChartBarIcon },
  { name: 'Settings', href: '/settings', icon: Cog6ToothIcon },
];

const Sidebar = () => {
  const { sidebarOpen } = useApp();

  return (
    <aside
      className={`fixed left-0 top-16 h-full bg-white shadow-lg transition-all duration-300 z-40 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      <nav className="flex flex-col h-full py-4">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 mx-2 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`
            }
          >
            <item.icon className="w-6 h-6 flex-shrink-0" />
            {sidebarOpen && (
              <span className="text-sm font-medium">{item.name}</span>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;