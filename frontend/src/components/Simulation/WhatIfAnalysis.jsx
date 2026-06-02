import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
} from 'recharts';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { CHART_COLORS } from '../../utils/constants';

const WhatIfAnalysis = ({ data, selectedScenario }) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  if (!data || !data.prices || data.prices.length === 0) {
    return (
      <div className="card">
        <div className="text-center text-gray-500 py-8">
          Run a what-if analysis to see price elasticity curve
        </div>
      </div>
    );
  }

  // Prepare chart data
  const chartData = data.prices.map((price, index) => ({
    price: price,
    revenue: data.revenues[index],
    demand: data.demands[index],
    isOptimal: price === data.optimal_price,
    isCurrent: price === data.prices[Math.floor(data.prices.length / 2)], // Approximate current price
  }));

  const optimalPoint = chartData.find(d => d.isOptimal);
  const currentPoint = chartData.find(d => d.isCurrent);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const point = payload[0].payload;
      return (
        <div className="bg-white p-4 shadow-lg rounded-lg border border-gray-200 min-w-[200px]">
          <p className="font-semibold text-gray-800 mb-2">Price: {formatCurrency(point.price)}</p>
          <p className="text-sm text-blue-600">Revenue: {formatCurrency(point.revenue)}</p>
          <p className="text-sm text-green-600">Demand: {formatNumber(point.demand)} units</p>
          {point.isOptimal && (
            <p className="text-xs text-purple-600 mt-1">⭐ Optimal Price Point</p>
          )}
          {point.isCurrent && (
            <p className="text-xs text-gray-500 mt-1">Current Price</p>
          )}
        </div>
      );
    }
    return null;
  };

  const findRevenueAtPrice = (price) => {
    const closest = chartData.reduce((prev, curr) => {
      return Math.abs(curr.price - price) < Math.abs(prev.price - price) ? curr : prev;
    });
    return closest;
  };

  const getRecommendation = () => {
    if (!optimalPoint || !currentPoint) return null;
    
    const diff = optimalPoint.revenue - currentPoint.revenue;
    const diffPct = (diff / currentPoint.revenue) * 100;
    
    if (diff > 0) {
      if (optimalPoint.price > currentPoint.price) {
        return {
          action: 'Increase Price',
          message: `Increasing price to ${formatCurrency(optimalPoint.price)} could increase revenue by ${formatCurrency(diff)} (${diffPct.toFixed(1)}%)`,
          color: 'blue',
        };
      } else {
        return {
          action: 'Decrease Price',
          message: `Decreasing price to ${formatCurrency(optimalPoint.price)} could increase revenue by ${formatCurrency(diff)} (${diffPct.toFixed(1)}%)`,
          color: 'green',
        };
      }
    } else {
      return {
        action: 'Maintain Price',
        message: `Current price of ${formatCurrency(currentPoint.price)} is optimal for revenue maximization`,
        color: 'gray',
      };
    }
  };

  const recommendation = getRecommendation();

  // Calculate elasticity at different points
  const calculateArcElasticity = (p1, p2, q1, q2) => {
    const pctPriceChange = (p2 - p1) / ((p1 + p2) / 2);
    const pctDemandChange = (q2 - q1) / ((q1 + q2) / 2);
    return (pctDemandChange / pctPriceChange).toFixed(2);
  };

  const midPoint = chartData[Math.floor(chartData.length / 2)];
  const nextPoint = chartData[Math.floor(chartData.length / 2) + 1];
  const elasticity = midPoint && nextPoint 
    ? calculateArcElasticity(midPoint.price, nextPoint.price, midPoint.demand, nextPoint.demand)
    : null;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">What-If Analysis</h3>
      
      {/* Elasticity Info */}
      {elasticity && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Price Elasticity at current point:</span>
            <span className="font-mono font-bold text-gray-800">{elasticity}</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {parseFloat(elasticity) < -1 
              ? 'Elastic demand - price changes significantly impact demand'
              : parseFloat(elasticity) > -0.5
              ? 'Inelastic demand - price changes have minimal impact on demand'
              : 'Unit elastic - revenue stable with price changes'}
          </div>
        </div>
      )}
      
      {/* Revenue Curve Chart */}
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="price" 
            tickFormatter={(value) => formatCurrency(value)}
            label={{ value: 'Price', position: 'bottom', offset: 0 }}
            stroke="#6b7280"
          />
          <YAxis 
            yAxisId="left"
            tickFormatter={(value) => formatCurrency(value)}
            label={{ value: 'Revenue', angle: -90, position: 'insideLeft', offset: -10 }}
            stroke="#3b82f6"
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            tickFormatter={(value) => formatNumber(value)}
            label={{ value: 'Demand (units)', angle: 90, position: 'insideRight', offset: -10 }}
            stroke="#10b981"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="revenue"
            stroke={CHART_COLORS.primary}
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 8 }}
            name="Revenue"
          />
          
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="demand"
            stroke={CHART_COLORS.secondary}
            strokeWidth={2}
            dot={{ r: 3 }}
            name="Demand"
          />
          
          {optimalPoint && (
            <>
              <ReferenceLine
                yAxisId="left"
                x={optimalPoint.price}
                stroke={CHART_COLORS.warning}
                strokeDasharray="5 5"
                label={{ value: 'Optimal', position: 'top', fill: '#f59e0b' }}
              />
              <ReferenceDot
                yAxisId="left"
                x={optimalPoint.price}
                y={optimalPoint.revenue}
                r={8}
                fill="#f59e0b"
                stroke="white"
                strokeWidth={2}
              />
            </>
          )}
          
          {currentPoint && (
            <ReferenceDot
              yAxisId="left"
              x={currentPoint.price}
              y={currentPoint.revenue}
              r={6}
              fill="#6b7280"
              stroke="white"
              strokeWidth={2}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
      
      {/* Recommendation Card */}
      {recommendation && (
        <div className={`mt-4 p-4 rounded-lg bg-${recommendation.color}-50 border border-${recommendation.color}-200`}>
          <div className="flex items-start space-x-3">
            <div className={`text-2xl text-${recommendation.color}-600`}>
              {recommendation.action === 'Increase Price' && '📈'}
              {recommendation.action === 'Decrease Price' && '📉'}
              {recommendation.action === 'Maintain Price' && '⚖️'}
            </div>
            <div>
              <h4 className={`font-semibold text-${recommendation.color}-800 mb-1`}>
                {recommendation.action} Recommendation
              </h4>
              <p className={`text-sm text-${recommendation.color}-700`}>
                {recommendation.message}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Interactive Price Selector */}
      <div className="mt-4">
        <label className="label">Try a specific price point</label>
        <div className="flex items-center space-x-2">
          <input
            type="range"
            min={Math.min(...data.prices)}
            max={Math.max(...data.prices)}
            step={(Math.max(...data.prices) - Math.min(...data.prices)) / 100}
            onChange={(e) => {
              const price = parseFloat(e.target.value);
              const point = findRevenueAtPrice(price);
              setHoveredPoint(point);
            }}
            className="flex-1"
          />
        </div>
        {hoveredPoint && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xs text-gray-500">Price</div>
                <div className="font-semibold">{formatCurrency(hoveredPoint.price)}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Demand</div>
                <div className="font-semibold">{formatNumber(hoveredPoint.demand)}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Revenue</div>
                <div className="font-semibold text-green-600">{formatCurrency(hoveredPoint.revenue)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Selected Scenario Info */}
      {selectedScenario && (
        <div className="mt-4 p-3 bg-primary-50 rounded-lg">
          <div className="text-sm font-medium text-primary-800 mb-1">Selected Scenario</div>
          <div className="text-xs text-primary-700">
            {selectedScenario.scenario_name}: {formatCurrency(selectedScenario.price)} → {formatCurrency(selectedScenario.revenue)} ({selectedScenario.revenue_change_pct > 0 ? '+' : ''}{selectedScenario.revenue_change_pct?.toFixed(1)}%)
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatIfAnalysis;