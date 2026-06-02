import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { usePricing } from '../context/PricingContext';
import { useApp } from '../context/AppContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import SimulationControls from '../components/Simulation/SimulationControls';
import RevenueProjection from '../components/Simulation/RevenueProjection';
import ScenarioCompare from '../components/Simulation/ScenarioCompare';
import WhatIfAnalysis from '../components/Simulation/WhatIfAnalysis';
import { formatCurrency } from '../utils/formatters';  // Fixed: was 'formsatters'

const RevenueSimulation = () => {
  const { selectedProduct } = useApp();
  const { getComprehensiveSimulation, simulatePrice } = usePricing();
  const [simulationData, setSimulationData] = useState(null);
  const [loading, setLocalLoading] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState(null);

  useEffect(() => {
    if (selectedProduct) {
      loadSimulation();
    }
  }, [selectedProduct]);

  const loadSimulation = async () => {
    setLocalLoading(true);
    const data = await getComprehensiveSimulation(selectedProduct?.id);
    setSimulationData(data);
    setLocalLoading(false);
  };

  const handleSimulatePrice = async (price) => {
    setLocalLoading(true);
    const result = await simulatePrice(selectedProduct?.id, price);
    setSimulationData(prev => ({
      ...prev,
      custom_simulation: result
    }));
    setLocalLoading(false);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Revenue Simulation</h1>
        <p className="text-gray-500 mt-1">What-if analysis and Monte Carlo simulations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SimulationControls onSimulate={handleSimulatePrice} />
        
        <RevenueProjection data={simulationData?.what_if_analysis} />
      </div>

      <div className="mt-6">
        <ScenarioCompare 
          scenarios={simulationData?.scenario_comparison}
          onSelectScenario={setSelectedScenario}
        />
      </div>

      <div className="mt-6">
        <WhatIfAnalysis 
          data={simulationData?.what_if_analysis}
          selectedScenario={selectedScenario}
        />
      </div>

      {simulationData?.monte_carlo_analysis && (
        <div className="mt-6 card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Monte Carlo Simulation</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <div className="text-sm text-gray-500">Mean Revenue</div>
              <div className="text-xl font-bold">{formatCurrency(simulationData.monte_carlo_analysis.mean_revenue)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Std Deviation</div>
              <div className="text-xl font-bold">{formatCurrency(simulationData.monte_carlo_analysis.std_revenue)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">95% CI (Lower)</div>
              <div className="text-xl font-bold">{formatCurrency(simulationData.monte_carlo_analysis.p5_revenue)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">95% CI (Upper)</div>
              <div className="text-xl font-bold">{formatCurrency(simulationData.monte_carlo_analysis.p95_revenue)}</div>
            </div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-800">Probability of Profit Increase</span>
              <span className="text-lg font-bold text-blue-800">
                {((simulationData.monte_carlo_analysis.probability_profit || 0) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      )}

      {simulationData?.recommendation && (
        <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">🎯</div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">Recommendation</h3>
              <p className="text-gray-700">{simulationData.recommendation}</p>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default RevenueSimulation;