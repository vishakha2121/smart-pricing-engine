import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { usePricing } from '../context/PricingContext';
import { useApp } from '../context/AppContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import DynamicPriceCard from '../components/Pricing/DynamicPriceCard';
import PriceRecommendation from '../components/Pricing/PriceRecommendation';
import ElasticitySlider from '../components/Pricing/ElasticitySlider';
import CompetitorTable from '../components/Pricing/CompetitorTable';
import { formatCurrency } from '../utils/formatters';

const PricingOptimizer = () => {
  const { selectedProduct } = useApp();
  const { 
    elasticity, 
    rlRecommendation, 
    simulationResults,
    getElasticity, 
    getRLOptimization, 
    simulatePrice,
    trainRLAgent 
  } = usePricing();
  
  const [newPrice, setNewPrice] = useState('');
  const [showSimulation, setShowSimulation] = useState(false);
  const [loading, setLocalLoading] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      loadData();
    }
  }, [selectedProduct]);

  const loadData = async () => {
    setLocalLoading(true);
    await getElasticity();
    await getRLOptimization();
    setLocalLoading(false);
  };

  const handleSimulate = async () => {
    if (!newPrice) return;
    setLocalLoading(true);
    await simulatePrice(selectedProduct?.id, parseFloat(newPrice));
    setShowSimulation(true);
    setLocalLoading(false);
  };

  const handleTrainRL = async () => {
    await trainRLAgent(selectedProduct?.id, 100);
    await getRLOptimization();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pricing Optimizer</h1>
        <p className="text-gray-500 mt-1">AI-powered dynamic pricing recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <DynamicPriceCard 
            recommendation={rlRecommendation}
            currentPrice={selectedProduct?.current_price}
          />
          
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Manual Price Simulation</h3>
            <div className="space-y-4">
              <div>
                <label className="label">Current Price</label>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(selectedProduct?.current_price || 0)}
                </div>
              </div>
              <div>
                <label className="label">New Price</label>
                <input
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Enter new price"
                  className="input"
                  step="0.01"
                />
              </div>
              <button
                onClick={handleSimulate}
                disabled={!newPrice}
                className="btn-primary w-full"
              >
                Simulate Price Change
              </button>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">RL Agent Training</h3>
            <p className="text-sm text-gray-500 mb-4">
              Train the Reinforcement Learning agent to improve pricing recommendations
            </p>
            <button onClick={handleTrainRL} className="btn-secondary w-full">
              Train RL Agent (100 episodes)
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <PriceRecommendation 
            elasticity={elasticity}
            rlRecommendation={rlRecommendation}
            simulation={simulationResults}
          />
          
          <ElasticitySlider elasticity={elasticity} />
        </div>
      </div>

      {showSimulation && simulationResults && (
        <div className="mt-6 card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Simulation Results</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-500">Revenue Impact</div>
              <div className={`text-xl font-bold ${simulationResults.revenue_impact > 0 ? 'text-success' : 'text-error'}`}>
                {simulationResults.revenue_impact_pct?.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Predicted Demand</div>
              <div className="text-xl font-bold">{Math.round(simulationResults.predicted_demand_total || 0)} units</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Predicted Revenue</div>
              <div className="text-xl font-bold">{formatCurrency(simulationResults.predicted_revenue_total || 0)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Recommendation</div>
              <div className="text-xl font-bold capitalize">{simulationResults.recommendation?.replace('_', ' ')}</div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default PricingOptimizer;