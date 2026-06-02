import React from 'react';
import ReactSlider from 'react-slider';

const ElasticitySlider = ({ elasticity }) => {
  const elasticityValue = elasticity?.elasticity || -1.5;
  const interpretation = elasticity?.interpretation || 'Elastic';
  
  // Convert elasticity to a 0-100 scale for visualization
  // Elasticity typically ranges from -3 to 0
  const normalizedValue = ((elasticityValue + 3) / 3) * 100;

  const getElasticityColor = (value) => {
    if (value < -2) return 'bg-red-500';
    if (value < -1.5) return 'bg-orange-500';
    if (value < -1) return 'bg-yellow-500';
    if (value < -0.5) return 'bg-green-500';
    return 'bg-blue-500';
  };

  const getRecommendation = (value) => {
    if (value < -1.5) return '📉 Highly Elastic - Consider lowering price to increase revenue';
    if (value < -1) return '📊 Elastic - Price changes significantly impact demand';
    if (value < -0.5) return '📈 Unitary - Revenue is relatively stable with price changes';
    return '💎 Inelastic - Consider raising price to increase revenue';
  };

  return (
    <div className="card">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Price Elasticity Analysis</h3>
        <p className="text-sm text-gray-500">How demand responds to price changes</p>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">Highly Elastic</span>
          <span className="text-sm font-medium text-gray-600">Inelastic</span>
        </div>
        <div className="relative">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${getElasticityColor(elasticityValue)} transition-all duration-300`}
              style={{ width: `${normalizedValue}%` }}
            />
          </div>
          <div
            className="absolute top-0 w-4 h-4 bg-white border-2 border-gray-400 rounded-full transform -translate-y-1/4"
            style={{ left: `${normalizedValue}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Elasticity: -3.0</span>
          <span>-2.0</span>
          <span>-1.0</span>
          <span>0.0</span>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600">Current Elasticity Value</span>
          <span className="text-2xl font-bold text-gray-800">{elasticityValue.toFixed(3)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Interpretation</span>
          <span className="font-medium text-gray-700">{interpretation}</span>
        </div>
      </div>

      <div className="p-3 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <span className="text-lg">💡</span>
          <div>
            <p className="text-sm font-medium text-blue-800 mb-1">Strategy Insight</p>
            <p className="text-sm text-blue-700">{getRecommendation(elasticityValue)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElasticitySlider;