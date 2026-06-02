import React from 'react';
import { InformationCircleIcon } from '@heroicons/react/24/outline';

const ElasticityInsight = ({ elasticity }) => {
  if (!elasticity) {
    return (
      <div className="card">
        <div className="text-center text-gray-500 py-6">
          No elasticity data available
        </div>
      </div>
    );
  }

  const getElasticityLevel = (value) => {
    if (value < -1.5) return { level: 'Highly Elastic', color: 'red', advice: 'Consider lowering prices to increase total revenue. Small price changes significantly impact demand.' };
    if (value < -1) return { level: 'Elastic', color: 'orange', advice: 'Price-sensitive customers. Competitive pricing will drive volume.' };
    if (value < -0.5) return { level: 'Unitary', color: 'blue', advice: 'Revenue remains stable with price changes. Focus on operational efficiency.' };
    return { level: 'Inelastic', color: 'green', advice: 'Customers are price-insensitive. Consider raising prices to increase revenue.' };
  };

  const insight = getElasticityLevel(elasticity.elasticity);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Elasticity Insights</h3>
        <InformationCircleIcon className="w-5 h-5 text-gray-400" />
      </div>

      <div className="space-y-4">
        <div className="text-center">
          <div className={`text-4xl font-bold text-${insight.color}-600`}>
            {elasticity.elasticity?.toFixed(3)}
          </div>
          <div className={`text-sm font-medium text-${insight.color}-600 mt-1`}>
            {insight.level}
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-600 mb-2">Interpretation</div>
          <div className="text-sm font-medium text-gray-800">
            {elasticity.interpretation}
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-sm text-blue-800 mb-1">Strategic Advice</div>
          <div className="text-sm text-blue-700">{insight.advice}</div>
        </div>

        {elasticity.data_points_used && (
          <div className="text-xs text-gray-500 text-center">
            Based on {elasticity.data_points_used} data points
          </div>
        )}
      </div>
    </div>
  );
};

export default ElasticityInsight;