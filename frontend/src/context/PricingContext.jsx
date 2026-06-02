import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../utils/constants';
import { useApp } from './AppContext';

const PricingContext = createContext();

export const usePricing = () => {
  const context = useContext(PricingContext);
  if (!context) {
    throw new Error('usePricing must be used within PricingProvider');
  }
  return context;
};

export const PricingProvider = ({ children }) => {
  const { selectedProduct, showToast, setLoading } = useApp();
  const [elasticity, setElasticity] = useState(null);
  const [rlRecommendation, setRlRecommendation] = useState(null);
  const [simulationResults, setSimulationResults] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [competitorData, setCompetitorData] = useState(null);

  const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

  const api = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const getElasticity = async (productId) => {
    try {
      setLoading(true);
      const response = await api.get(`${API_ENDPOINTS.PRICING.ELASTICITY}/${productId || selectedProduct?.id}`);
      setElasticity(response.data);
      return response.data;
    } catch (error) {
      showToast(error.response?.data?.detail || 'Error fetching elasticity', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getRLOptimization = async (productId) => {
    try {
      setLoading(true);
      const response = await api.post(`${API_ENDPOINTS.PRICING.OPTIMIZE_RL}/${productId || selectedProduct?.id}`);
      setRlRecommendation(response.data);
      return response.data;
    } catch (error) {
      showToast(error.response?.data?.detail || 'Error getting RL optimization', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const simulatePrice = async (productId, newPrice) => {
    try {
      setLoading(true);
      const response = await api.post(`${API_ENDPOINTS.PRICING.SIMULATE}/${productId || selectedProduct?.id}?new_price=${newPrice}`);
      setSimulationResults(response.data);
      return response.data;
    } catch (error) {
      showToast(error.response?.data?.detail || 'Error running simulation', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getDemandForecast = async (productId, days = 30) => {
    try {
      setLoading(true);
      const response = await api.get(`${API_ENDPOINTS.DEMAND.FORECAST}/${productId || selectedProduct?.id}?days=${days}`);
      setForecast(response.data);
      return response.data;
    } catch (error) {
      showToast(error.response?.data?.detail || 'Error fetching demand forecast', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getCompetitorAnalysis = async (productId) => {
    try {
      setLoading(true);
      const response = await api.get(`${API_ENDPOINTS.COMPETITORS.ANALYSIS}/${productId || selectedProduct?.id}`);
      setCompetitorData(response.data);
      return response.data;
    } catch (error) {
      showToast(error.response?.data?.detail || 'Error fetching competitor analysis', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getComprehensiveSimulation = async (productId) => {
    try {
      setLoading(true);
      const response = await api.get(`${API_ENDPOINTS.SIMULATION.COMPREHENSIVE}/${productId || selectedProduct?.id}`);
      return response.data;
    } catch (error) {
      showToast(error.response?.data?.detail || 'Error running comprehensive simulation', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const trainRLAgent = async (productId, episodes = 100) => {
    try {
      setLoading(true);
      const response = await api.post(`${API_ENDPOINTS.PRICING.TRAIN_RL}/${productId || selectedProduct?.id}?episodes=${episodes}`);
      showToast('RL Agent trained successfully!', 'success');
      return response.data;
    } catch (error) {
      showToast(error.response?.data?.detail || 'Error training RL agent', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    elasticity,
    rlRecommendation,
    simulationResults,
    forecast,
    competitorData,
    getElasticity,
    getRLOptimization,
    simulatePrice,
    getDemandForecast,
    getCompetitorAnalysis,
    getComprehensiveSimulation,
    trainRLAgent,
  };

  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>;
};