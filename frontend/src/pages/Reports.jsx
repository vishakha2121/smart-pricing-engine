import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { CHART_COLORS } from '../utils/constants';
import { formatCurrency, formatNumber } from '../utils/formatters';

const Reports = () => {
  const [reportType, setReportType] = useState('revenue');

  // Mock data for demonstration
  const revenueData = [
    { month: 'Jan', revenue: 45000, costs: 25000, profit: 20000 },
    { month: 'Feb', revenue: 52000, costs: 28000, profit: 24000 },
    { month: 'Mar', revenue: 48000, costs: 26000, profit: 22000 },
    { month: 'Apr', revenue: 61000, costs: 31000, profit: 30000 },
    { month: 'May', revenue: 58000, costs: 29000, profit: 29000 },
    { month: 'Jun', revenue: 72000, costs: 35000, profit: 37000 },
  ];

  const elasticityData = [
    { name: 'Airlines', elasticity: -1.8 },
    { name: 'Hotels', elasticity: -1.4 },
    { name: 'E-commerce', elasticity: -1.9 },
    { name: 'Retail', elasticity: -1.2 },
  ];

  const marketShareData = [
    { name: 'Your Brand', value: 35, color: CHART_COLORS.primary },
    { name: 'Competitor A', value: 25, color: CHART_COLORS.secondary },
    { name: 'Competitor B', value: 20, color: CHART_COLORS.warning },
    { name: 'Others', value: 20, color: CHART_COLORS.purple },
  ];

  const renderReport = () => {
    switch (reportType) {
      case 'revenue':
        return (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue & Profit Analysis</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke={CHART_COLORS.primary} name="Revenue" strokeWidth={2} />
                <Line type="monotone" dataKey="profit" stroke={CHART_COLORS.success} name="Profit" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );

      case 'elasticity':
        return (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Price Elasticity by Category</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={elasticityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[-2.5, -0.5]} />
                <Tooltip />
                <Bar dataKey="elasticity" fill={CHART_COLORS.warning} name="Elasticity" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'market':
        return (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Market Share Distribution</h3>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={marketShareData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={150}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {marketShareData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
        <p className="text-gray-500 mt-1">Comprehensive business performance reports</p>
      </div>

      <div className="mb-6">
        <div className="flex space-x-2">
          <button
            onClick={() => setReportType('revenue')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              reportType === 'revenue'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Revenue Report
          </button>
          <button
            onClick={() => setReportType('elasticity')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              reportType === 'elasticity'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Elasticity Report
          </button>
          <button
            onClick={() => setReportType('market')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              reportType === 'market'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Market Share
          </button>
        </div>
      </div>

      {renderReport()}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Key Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Customer Acquisition Cost</span>
              <span className="font-semibold">{formatCurrency(45.50)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Customer Lifetime Value</span>
              <span className="font-semibold">{formatCurrency(1250)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Conversion Rate</span>
              <span className="font-semibold">3.2%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Average Order Value</span>
              <span className="font-semibold">{formatCurrency(89.99)}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Export Options</h3>
          <div className="space-y-3">
            <button className="w-full btn-secondary">Export as PDF</button>
            <button className="w-full btn-secondary">Export as CSV</button>
            <button className="w-full btn-secondary">Export as Excel</button>
            <button className="w-full btn-secondary">Schedule Email Report</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Reports;