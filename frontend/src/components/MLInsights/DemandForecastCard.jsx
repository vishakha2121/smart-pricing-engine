import React from 'react';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/solid';
import { formatNumber, formatPercentage } from '../../utils/formatters';

const DemandForecastCard = ({ forecast }) => {
  if (!forecast) {
    return (
      <div className="card">
        <div className="text-center text-gray-500 py-8">
          No forecast data available
        </div>
      </div>
    );
  }

  const trend = forecast.total_forecasted_demand > (forecast.average_daily_demand * 30) ? 'up' : 'down';
  const trendPercent = Math.abs(((forecast.total_forecasted_demand - (forecast.average_daily_demand * 30)) / (forecast.average_daily_demand * 30)) * 100);

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Forecast Summary</h3>
      
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-lg p-4 text-white">
          <div className="text-sm opacity-90 mb-1">Total Forecasted Demand</div>
          <div className="text-3xl font-bold">{formatNumber(forecast.total_forecasted_demand || 0)}</div>
          <div className="flex items-center text-sm mt-2">
            {trend === 'up' ? (
              <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
            ) : (
              <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
            )}
            {formatPercentage(trendPercent)} vs baseline
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">Avg Daily Demand</div>
            <div className="text-lg font-semibold">{formatNumber(forecast.average_daily_demand || 0)}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">Model Accuracy</div>
            <div className="text-lg font-semibold">{((forecast.model_accuracy || 0) * 100).toFixed(1)}%</div>
          </div>
        </div>

        {forecast.seasonality_detected && (
          <div className="bg-yellow-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-lg">📅</span>
              <span className="text-sm font-medium text-yellow-800">Seasonality Detected</span>
            </div>
            <p className="text-xs text-yellow-700">
              Demand patterns show weekly seasonality. Adjust inventory and pricing accordingly.
            </p>
          </div>
        )}

        {forecast.recommendation && (
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-lg">💡</span>
              <span className="text-sm font-medium text-blue-800">Recommendation</span>
            </div>
            <p className="text-xs text-blue-700">{forecast.recommendation}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DemandForecastCard;