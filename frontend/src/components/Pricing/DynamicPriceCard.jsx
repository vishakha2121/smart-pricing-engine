import React from 'react';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/solid';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

const DynamicPriceCard = ({ recommendation, currentPrice }) => {
  if (!recommendation) {
    return (
      <div className="card">
        <div className="text-center text-gray-500 py-8">
          Click "Get AI Recommendation" to see dynamic pricing
        </div>
      </div>
    );
  }

  const priceChange = recommendation.recommended_change || 0;
  const isIncrease = priceChange > 0;
  const isDecrease = priceChange < 0;

  return (
    <div className="card bg-gradient-to-r from-primary-600 to-primary-800 text-white">
      <div className="mb-4">
        <h3 className="text-lg font-semibold opacity-90">RL-Optimized Price</h3>
        <p className="text-sm opacity-75">Reinforcement Learning Recommendation</p>
      </div>

      <div className="text-center mb-6">
        <div className="text-5xl font-bold mb-2">
          {formatCurrency(recommendation.recommended_price)}
        </div>
        <div className={`flex items-center justify-center space-x-1 ${isIncrease ? 'text-green-300' : isDecrease ? 'text-red-300' : 'text-gray-300'}`}>
          {isIncrease && <ArrowTrendingUpIcon className="w-5 h-5" />}
          {isDecrease && <ArrowTrendingDownIcon className="w-5 h-5" />}
          <span className="text-lg">
            {isIncrease ? '+' : ''}{formatPercentage(priceChange)} vs current
          </span>
        </div>
        <div className="text-sm opacity-75 mt-1">
          Current: {formatCurrency(currentPrice)}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="opacity-75">Action</span>
          <span className="font-semibold">{recommendation.action || 'Maintain'}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="opacity-75">Confidence Score</span>
          <div className="flex items-center space-x-2">
            <div className="w-24 h-2 bg-white bg-opacity-30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-400 rounded-full"
                style={{ width: `${(recommendation.confidence_score || 0.5) * 100}%` }}
              />
            </div>
            <span>{((recommendation.confidence_score || 0.5) * 100).toFixed(0)}%</span>
          </div>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="opacity-75">Exploration Rate</span>
          <span>{((recommendation.exploration_rate || 0.1) * 100).toFixed(1)}%</span>
        </div>
      </div>

      {recommendation.reasoning && (
        <div className="mt-4 pt-4 border-t border-white border-opacity-20">
          <div className="text-xs opacity-75 mb-1">Reasoning</div>
          <div className="text-sm">{recommendation.reasoning}</div>
        </div>
      )}
    </div>
  );
};

export default DynamicPriceCard;