import React from 'react';
import {
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from 'recharts';
import { CHART_COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

const RevenueChart = ({ data }) => {
  const chartData = data?.dates?.map((date, index) => ({
    date: new Date(date).toLocaleDateString(),
    actual: data.actual_revenue?.[index] || 0,
    predicted: data.predicted_revenue?.[index] || 0,
  })) || [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 shadow-lg rounded-lg border border-gray-200">
          <p className="font-semibold text-gray-800 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Revenue Trend</h3>
        <p className="text-sm text-gray-500">Actual vs Predicted Revenue (Last 30 days)</p>
      </div>
      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#6b7280" />
          <YAxis tickFormatter={(value) => formatCurrency(value)} stroke="#6b7280" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Area
            type="monotone"
            dataKey="actual"
            fill={CHART_COLORS.primary}
            stroke={CHART_COLORS.primary}
            fillOpacity={0.1}
            name="Actual Revenue"
          />
          <Line
            type="monotone"
            dataKey="predicted"
            stroke={CHART_COLORS.warning}
            strokeWidth={2}
            dot={false}
            name="Predicted Revenue"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;