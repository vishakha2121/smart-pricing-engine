import { useState } from 'react';
import { simulationAPI } from '../services/simulationAPI';

export const useSimulation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [simulationData, setSimulationData] = useState(null);

  const runSimulation = async (productId, newPrice) => {
    setLoading(true);
    setError(null);
    try {
      const response = await simulationAPI.simulatePrice(productId, newPrice);
      setSimulationData(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const runComprehensiveSimulation = async (productId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await simulationAPI.getComprehensive(productId);
      setSimulationData(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    runSimulation,
    runComprehensiveSimulation,
    loading,
    error,
    simulationData,
  };
};