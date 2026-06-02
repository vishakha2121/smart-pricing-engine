import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from 'recharts';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { CHART_COLORS } from '../../utils/constants';

const RevenueProjection = ({ data }) => {
  if (!data) {
    return (
      <div className="card">
        <div className="text-center text-gray-500 py-8">
          Run a simulation to see revenue projections
        </div>
      </div>
    );
  }

  // Prepare chart data from what-if analysis
  const chartData = data.prices?.map((price, index) => ({
    price: price,
    revenue: data.revenues?.[index] || 0,
    demand: data.demands?.[index] || 0,
  })) || [];

  const optimalPoint = {
    price: data.optimal_price,
    revenue: data.optimal_revenue,
  };

  const currentRevenue = data.current_revenue || (chartData[0]?.revenue || 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 shadow-lg rounded-lg border border-gray-200">
          <p className="font-semibold text-gray-800 mb-2">Price: {formatCurrency(label)}</p>
          <p className="text-sm text-blue-600">Revenue: {formatCurrency(payload[0].value)}</p>
          {payload[1] && (
            <p className="text-sm text-green-600">Demand: {formatNumber(payload[1].value)} units</p>
          )}
        </div>
      );
    }
    return null;
  };

  const revenueIncrease = optimalPoint.revenue - currentRevenue;
  const revenueIncreasePct = (revenueIncrease / currentRevenue) * 100;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue Projection</h3>
      
      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-xs text-gray-600 mb-1">Current Revenue</div>
          <div className="text-xl font-bold text-gray-800">{formatCurrency(currentRevenue)}</div>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <div className="text-xs text-gray-600 mb-1">Optimal Revenue</div>
          <div className="text-xl font-bold text-green-600">{formatCurrency(optimalPoint.revenue)}</div>
          <div className="text-xs text-green-600">+{revenueIncreasePct.toFixed(1)}% increase</div>
        </div>
      </div>
      
      {/* Revenue Curve Chart */}
      <div className="mb-4">
        <div className="text-sm font-medium text-gray-700 mb-2">Revenue vs Price Curve</div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="price" 
              tickFormatter={(value) => formatCurrency(value)}
              stroke="#6b7280"
            />
            <YAxis 
              tickFormatter={(value) => formatCurrency(value)}
              stroke="#6b7280"
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke={CHART_COLORS.primary}
              fill={CHART_COLORS.primary}
              fillOpacity={0.1}
              name="Revenue"
            />
            <Line
              type="monotone"
              dataKey="demand"
              stroke={CHART_COLORS.secondary}
              strokeWidth={2}
              dot={false}
              name="Demand"
              yAxisId="right"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Optimal Point Highlight */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-600">Optimal Price Point</div>
            <div className="text-2xl font-bold text-primary-700">
              {formatCurrency(optimalPoint.price)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Maximizes total revenue
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">Expected Revenue</div>
            <div className="text-xl font-bold text-green-600">
              {formatCurrency(optimalPoint.revenue)}
            </div>
            <div className="text-xs text-green-600">
              +{revenueIncreasePct.toFixed(1)}% vs current
            </div>
          </div>
        </div>
      </div>
      
      {/* Key Insights */}
      <div className="mt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Revenue Maximizing Price:</span>
          <span className="font-semibold">{formatCurrency(optimalPoint.price)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Revenue at Optimal Price:</span>
          <span className="font-semibold text-green-600">{formatCurrency(optimalPoint.revenue)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Potential Revenue Gain:</span>
          <span className="font-semibold text-green-600">{formatCurrency(revenueIncrease)} ({revenueIncreasePct.toFixed(1)}%)</span>
        </div>
      </div>
    </div>
  );
};

export default RevenueProjection;