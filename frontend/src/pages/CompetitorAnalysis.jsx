import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { usePricing } from '../context/PricingContext';
import { useApp } from '../context/AppContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import CompetitorTable from '../components/Pricing/CompetitorTable';
import { formatCurrency, formatPercentage } from '../utils/formatters';

const CompetitorAnalysis = () => {
  const { selectedProduct } = useApp();
  const { competitorData, getCompetitorAnalysis } = usePricing();
  const [loading, setLocalLoading] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState('competitive');

  useEffect(() => {
    if (selectedProduct) {
      loadData();
    }
  }, [selectedProduct]);

  const loadData = async () => {
    setLocalLoading(true);
    await getCompetitorAnalysis(selectedProduct?.id);
    setLocalLoading(false);
  };

  const strategies = {
    competitive: {
      name: 'Competitive Match',
      description: 'Match competitor pricing to stay competitive',
      icon: '⚖️',
    },
    discount: {
      name: 'Discount Strategy',
      description: 'Price 5-10% below competitors to gain market share',
      icon: '💰',
    },
    premium: {
      name: 'Premium Strategy',
      description: 'Price 10-15% above competitors for premium positioning',
      icon: '👑',
    },
    aggressive: {
      name: 'Aggressive Undercut',
      description: 'Price significantly below competitors to capture market',
      icon: '⚡',
    },
  };

  const getRecommendedPrice = () => {
    if (!competitorData) return selectedProduct?.current_price;
    const strategy = competitorData.recommended_strategies;
    switch (selectedStrategy) {
      case 'discount':
        return strategy.undercut_5pct;
      case 'premium':
        return strategy.premium_10pct;
      case 'aggressive':
        return strategy.aggressive_undercut;
      default:
        return strategy.match_price;
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Competitor Analysis</h1>
        <p className="text-gray-500 mt-1">Real-time market intelligence and competitive pricing</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CompetitorTable data={competitorData} />
        </div>

        <div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Market Position</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Market Position</span>
                <span className={`badge-${competitorData?.market_position === 'premium' ? 'warning' : competitorData?.market_position === 'discount' ? 'success' : 'info'}`}>
                  {competitorData?.market_position?.toUpperCase() || 'UNKNOWN'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Price Index</span>
                <span className="font-semibold">{((competitorData?.price_index || 1) * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Avg Competitor Price</span>
                <span className="font-semibold">{formatCurrency(competitorData?.avg_competitor_price || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Your Current Price</span>
                <span className="font-semibold">{formatCurrency(selectedProduct?.current_price || 0)}</span>
              </div>
            </div>
          </div>

          <div className="card mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Pricing Strategy</h3>
            <div className="space-y-3">
              {Object.entries(strategies).map(([key, strategy]) => (
                <button
                  key={key}
                  onClick={() => setSelectedStrategy(key)}
                  className={`w-full p-3 rounded-lg text-left transition-all ${
                    selectedStrategy === key
                      ? 'bg-primary-50 border-2 border-primary-500'
                      : 'bg-gray-50 border border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">{strategy.icon}</span>
                      <span className="font-medium">{strategy.name}</span>
                    </div>
                    {selectedStrategy === key && (
                      <span className="text-primary-600">✓</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{strategy.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="card mt-6 bg-gradient-to-r from-primary-500 to-primary-700 text-white">
            <h3 className="text-lg font-semibold mb-2">Recommended Price</h3>
            <div className="text-3xl font-bold mb-2">{formatCurrency(getRecommendedPrice())}</div>
            <p className="text-sm opacity-90 mb-4">
              Based on {selectedStrategy} strategy
            </p>
            <button className="w-full bg-white text-primary-700 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors">
              Apply Recommendation
            </button>
          </div>
        </div>
      </div>

      {competitorData?.insights && (
        <div className="mt-6 card bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">💡</div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">Market Insight</h3>
              <p className="text-gray-700">{competitorData.insights}</p>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CompetitorAnalysis;