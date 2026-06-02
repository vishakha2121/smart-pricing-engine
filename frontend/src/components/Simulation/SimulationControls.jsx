import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { usePricing } from '../../context/PricingContext';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

const SimulationControls = ({ onSimulate }) => {
  const { selectedProduct } = useApp();
  const { simulatePrice } = usePricing();
  
  const [priceChangeType, setPriceChangeType] = useState('percentage');
  const [percentageValue, setPercentageValue] = useState(0);
  const [absoluteValue, setAbsoluteValue] = useState('');
  const [duration, setDuration] = useState(30);
  const [includeCompetitors, setIncludeCompetitors] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);

  const currentPrice = selectedProduct?.current_price || 0;
  
  const calculateNewPrice = () => {
    if (priceChangeType === 'percentage') {
      return currentPrice * (1 + percentageValue / 100);
    } else {
      return parseFloat(absoluteValue) || currentPrice;
    }
  };

  const handleSimulate = async () => {
    const newPrice = calculateNewPrice();
    
    if (newPrice <= 0) {
      toast.error('Price must be greater than 0');
      return;
    }
    
    if (newPrice > currentPrice * 2) {
      toast.error('Price increase cannot exceed 100%');
      return;
    }
    
    if (newPrice < currentPrice * 0.5) {
      toast.error('Price decrease cannot exceed 50%');
      return;
    }
    
    setIsSimulating(true);
    
    try {
      const result = await simulatePrice(selectedProduct?.id, newPrice);
      if (result && onSimulate) {
        onSimulate(result);
      }
      toast.success('Simulation completed successfully!');
    } catch (error) {
      toast.error('Simulation failed. Please try again.');
    } finally {
      setIsSimulating(false);
    }
  };

  const quickActions = [
    { label: '-20%', value: -20, color: 'red' },
    { label: '-10%', value: -10, color: 'orange' },
    { label: '-5%', value: -5, color: 'yellow' },
    { label: '+5%', value: 5, color: 'green' },
    { label: '+10%', value: 10, color: 'blue' },
    { label: '+20%', value: 20, color: 'purple' },
  ];

  const getPriceChangeImpact = () => {
    const newPrice = calculateNewPrice();
    const changePercent = ((newPrice - currentPrice) / currentPrice) * 100;
    
    if (changePercent > 0) {
      return { 
        text: `Price increase of ${changePercent.toFixed(1)}%`, 
        color: 'text-blue-600',
        recommendation: 'Will reduce demand but increase margin per unit'
      };
    } else if (changePercent < 0) {
      return { 
        text: `Price decrease of ${Math.abs(changePercent).toFixed(1)}%`, 
        color: 'text-orange-600',
        recommendation: 'Will increase demand but reduce margin per unit'
      };
    } else {
      return { 
        text: 'No price change', 
        color: 'text-gray-600',
        recommendation: 'Revenue will remain at current levels'
      };
    }
  };

  const impact = getPriceChangeImpact();

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Simulation Controls</h3>
      
      {/* Current Price Display */}
      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Current Price</span>
          <span className="text-2xl font-bold text-gray-800">{formatCurrency(currentPrice)}</span>
        </div>
      </div>
      
      {/* Price Change Type Toggle */}
      <div className="mb-4">
        <label className="label">Price Change Method</label>
        <div className="flex space-x-2">
          <button
            onClick={() => setPriceChangeType('percentage')}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              priceChangeType === 'percentage'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Percentage (%)
          </button>
          <button
            onClick={() => setPriceChangeType('absolute')}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              priceChangeType === 'absolute'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Absolute ($)
          </button>
        </div>
      </div>
      
      {/* Price Input */}
      <div className="mb-4">
        <label className="label">
          {priceChangeType === 'percentage' ? 'Price Change (%)' : 'New Price ($)'}
        </label>
        {priceChangeType === 'percentage' ? (
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={percentageValue}
              onChange={(e) => setPercentageValue(parseFloat(e.target.value) || 0)}
              className="input flex-1"
              step="1"
              placeholder="Enter percentage"
            />
            <span className="text-gray-500">%</span>
          </div>
        ) : (
          <input
            type="number"
            value={absoluteValue}
            onChange={(e) => setAbsoluteValue(e.target.value)}
            className="input"
            step="0.01"
            placeholder="Enter new price"
          />
        )}
      </div>
      
      {/* Quick Action Buttons */}
      <div className="mb-4">
        <label className="label">Quick Actions</label>
        <div className="grid grid-cols-3 gap-2">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => {
                if (priceChangeType === 'percentage') {
                  setPercentageValue(action.value);
                } else {
                  const newPrice = currentPrice * (1 + action.value / 100);
                  setAbsoluteValue(newPrice.toFixed(2));
                }
              }}
              className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                action.value > 0
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-red-100 text-red-700 hover:bg-red-200'
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Simulation Parameters */}
      <div className="mb-4">
        <label className="label">Simulation Duration (days)</label>
        <select
          value={duration}
          onChange={(e) => setDuration(parseInt(e.target.value))}
          className="input"
        >
          <option value={7}>7 days (1 week)</option>
          <option value={30}>30 days (1 month)</option>
          <option value={60}>60 days (2 months)</option>
          <option value={90}>90 days (3 months)</option>
          <option value={180}>180 days (6 months)</option>
          <option value={365}>365 days (1 year)</option>
        </select>
      </div>
      
      {/* Competitor Reaction Toggle */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="font-medium text-gray-700">Include Competitor Reaction</div>
          <div className="text-xs text-gray-500">Simulate competitor price changes</div>
        </div>
        <button
          onClick={() => setIncludeCompetitors(!includeCompetitors)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            includeCompetitors ? 'bg-primary-600' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              includeCompetitors ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
      
      {/* Impact Preview */}
      <div className={`bg-${impact.color.split('-')[1]}-50 rounded-lg p-3 mb-4`}>
        <div className={`text-sm font-medium ${impact.color} mb-1`}>
          {impact.text}
        </div>
        <div className="text-xs text-gray-600">
          {impact.recommendation}
        </div>
        <div className="text-xs text-gray-500 mt-2">
          New Price: {formatCurrency(calculateNewPrice())}
        </div>
      </div>
      
      {/* Simulate Button */}
      <button
        onClick={handleSimulate}
        disabled={isSimulating}
        className="btn-primary w-full py-3 text-lg"
      >
        {isSimulating ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Running Simulation...</span>
          </div>
        ) : (
          'Run Simulation'
        )}
      </button>
      
      {/* Info Note */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        Simulation uses ML models to predict demand changes based on price elasticity
      </div>
    </div>
  );
};

export default SimulationControls;