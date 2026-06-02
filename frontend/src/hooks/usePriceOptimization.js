import { useState } from 'react';
import { pricingAPI } from '../services/pricingAPI';

export const usePriceOptimization = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const optimizePrice = async (productId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pricingAPI.optimizeWithRL(productId);
      setResult(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const simulatePrice = async (productId, newPrice) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pricingAPI.simulatePrice(productId, newPrice);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    optimizePrice,
    simulatePrice,
    loading,
    error,
    result,
  };
};