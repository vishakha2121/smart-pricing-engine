import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from 'recharts';
import { usePricing } from '../context/PricingContext';
import { useApp } from '../context/AppContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import DemandForecastCard from '../components/MLInsights/DemandForecastCard';
import { CHART_COLORS } from '../utils/constants';
import { formatNumber } from '../utils/formatters';

const DemandForecast = () => {
  const { selectedProduct } = useApp();
  const { forecast, getDemandForecast } = usePricing();
  const [forecastDays, setForecastDays] = useState(30);
  const [loading, setLocalLoading] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      loadForecast();
    }
  }, [selectedProduct, forecastDays]);

  const loadForecast = async () => {
    setLocalLoading(true);
    await getDemandForecast(selectedProduct?.id, forecastDays);
    setLocalLoading(false);
  };

  const chartData = forecast?.forecast_dates?.map((date, index) => ({
    date: new Date(date).toLocaleDateString(),
    demand: forecast.forecasted_demand?.[index] || 0,
    lower: forecast.confidence_intervals?.[index]?.lower || 0,
    upper: forecast.confidence_intervals?.[index]?.upper || 0,
  })) || [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 shadow-lg rounded-lg border border-gray-200">
          <p className="font-semibold text-gray-800 mb-2">{label}</p>
          <p className="text-sm text-blue-600">Demand: {formatNumber(payload[0].value)} units</p>
          <p className="text-xs text-gray-500">95% CI: {formatNumber(payload[0].payload.lower)} - {formatNumber(payload[0].payload.upper)}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Demand Forecast</h1>
        <p className="text-gray-500 mt-1">AI-powered demand prediction with confidence intervals</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Forecast Chart</h3>
                <p className="text-sm text-gray-500">Next {forecastDays} days demand prediction</p>
              </div>
              <select
                value={forecastDays}
                onChange={(e) => setForecastDays(parseInt(e.target.value))}
                className="input w-32"
              >
                <option value={7}>7 days</option>
                <option value={30}>30 days</option>
                <option value={60}>60 days</option>
                <option value={90}>90 days</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" angle={-45} textAnchor="end" height={80} />
                <YAxis stroke="#6b7280" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="upper"
                  fill={CHART_COLORS.primary}
                  stroke="none"
                  fillOpacity={0.1}
                  name="Upper Bound"
                />
                <Area
                  type="monotone"
                  dataKey="lower"
                  fill={CHART_COLORS.primary}
                  stroke="none"
                  fillOpacity={0.1}
                  name="Lower Bound"
                />
                <Line
                  type="monotone"
                  dataKey="demand"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={3}
                  dot={false}
                  name="Forecasted Demand"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <DemandForecastCard forecast={forecast} />
        </div>
      </div>

      {forecast?.seasonality_detected && (
        <div className="mt-6 card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Seasonality Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Peak Demand Days</div>
              <div className="font-semibold text-gray-800">
                {forecast.peak_days?.map(d => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d]).join(', ') || 'None detected'}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Total Forecasted Demand</div>
              <div className="text-2xl font-bold text-gray-800">{formatNumber(forecast.total_forecasted_demand || 0)}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Model Accuracy</div>
              <div className="text-2xl font-bold text-gray-800">{((forecast.model_accuracy || 0) * 100).toFixed(1)}%</div>
            </div>
          </div>
          {forecast.recommendation && (
            <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
              <div className="text-sm font-semibold text-yellow-800 mb-1">Recommendation</div>
              <div className="text-sm text-yellow-700">{forecast.recommendation}</div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default DemandForecast;