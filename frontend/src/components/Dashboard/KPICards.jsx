import React from 'react';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/solid';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const KPICards = ({ data }) => {
  const cards = [
    {
      title: 'Total Revenue (30d)',
      value: formatCurrency(data?.total_revenue_30d || 0),
      change: '+12.5%',
      trend: 'up',
      icon: '💰',
      color: 'bg-green-500',
    },
    {
      title: 'Revenue (Last 7d)',
      value: formatCurrency(data?.revenue_last_7d || 0),
      change: '+8.3%',
      trend: 'up',
      icon: '📈',
      color: 'bg-blue-500',
    },
    {
      title: 'Avg Price Elasticity',
      value: data?.avg_price_elasticity?.toFixed(2) || '-1.50',
      change: '-0.2',
      trend: 'down',
      icon: '⚡',
      color: 'bg-purple-500',
    },
    {
      title: 'Active Products',
      value: formatNumber(data?.total_products || 0),
      change: '+3',
      trend: 'up',
      icon: '📦',
      color: 'bg-orange-500',
    },
    {
      title: 'Low Inventory Alert',
      value: formatNumber(data?.products_low_inventory || 0),
      change: '-2',
      trend: 'down',
      icon: '⚠️',
      color: 'bg-red-500',
    },
    {
      title: 'Active Simulations',
      value: formatNumber(data?.active_simulations || 0),
      change: '+5',
      trend: 'up',
      icon: '🎯',
      color: 'bg-indigo-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card, index) => (
        <div key={index} className="stat-card hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center text-white text-xl`}>
              {card.icon}
            </div>
            <div className={`flex items-center text-sm ${card.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {card.trend === 'up' ? (
                <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
              ) : (
                <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
              )}
              {card.change}
            </div>
          </div>
          <div className="stat-value">{card.value}</div>
          <div className="stat-label">{card.title}</div>
        </div>
      ))}
    </div>
  );
};

export default KPICards;