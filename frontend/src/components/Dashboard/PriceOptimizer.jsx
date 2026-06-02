import React, { useState } from 'react';
import { usePricing } from '../../context/PricingContext';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

const PriceOptimizer = () => {
  const { selectedProduct } = useApp();
  const { getRLOptimization, simulatePrice } = usePricing();
  const [customPrice, setCustomPrice] = useState('');
  const [optimizing, setOptimizing] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const handleGetOptimization = async () => {
    if (!selectedProduct) return;
    setOptimizing(true);
    await getRLOptimization(selectedProduct.id);
    setOptimizing(false);
    toast.success('Price optimization complete!');
  };

  const handleSimulate = async () => {
    if (!selectedProduct || !customPrice) return;
    setSimulating(true);
    await simulatePrice(selectedProduct.id, parseFloat(customPrice));
    setSimulating(false);
    toast.success('Simulation complete!');
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Price Optimizer</h3>
      
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Current Price</span>
            <span className="text-2xl font-bold text-gray-800">
              {formatCurrency(selectedProduct?.current_price || 0)}
            </span>
          </div>
          <button
            onClick={handleGetOptimization}
            disabled={optimizing}
            className="w-full btn-primary mt-2"
          >
            {optimizing ? 'Optimizing...' : 'Get AI Recommendation'}
          </button>
        </div>

        <div className="border-t border-gray-200 pt-4">
          <div className="text-sm font-medium text-gray-700 mb-2">Custom Simulation</div>
          <div className="flex space-x-2">
            <input
              type="number"
              value={customPrice}
              onChange={(e) => setCustomPrice(e.target.value)}
              placeholder="Enter price"
              className="input flex-1"
              step="0.01"
            />
            <button
              onClick={handleSimulate}
              disabled={simulating || !customPrice}
              className="btn-secondary"
            >
              {simulating ? 'Running...' : 'Simulate'}
            </button>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Quick Actions:</span>
            <div className="space-x-2">
              <button 
                onClick={() => setCustomPrice((selectedProduct?.current_price * 0.9).toFixed(2))}
                className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded"
              >
                -10%
              </button>
              <button 
                onClick={() => setCustomPrice((selectedProduct?.current_price * 0.95).toFixed(2))}
                className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded"
              >
                -5%
              </button>
              <button 
                onClick={() => setCustomPrice((selectedProduct?.current_price * 1.05).toFixed(2))}
                className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded"
              >
                +5%
              </button>
              <button 
                onClick={() => setCustomPrice((selectedProduct?.current_price * 1.1).toFixed(2))}
                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
              >
                +10%
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceOptimizer;