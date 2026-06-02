import api from './api';
import { API_ENDPOINTS } from '../utils/constants';

export const pricingAPI = {
  getElasticity: (productId) => 
    api.get(`${API_ENDPOINTS.PRICING.ELASTICITY}/${productId}`),
  
  getElasticityInsights: (productId) => 
    api.get(`${API_ENDPOINTS.PRICING.ELASTICITY}/${productId}/insights`),
  
  optimizeWithRL: (productId) => 
    api.post(`${API_ENDPOINTS.PRICING.OPTIMIZE_RL}/${productId}`),
  
  simulatePrice: (productId, newPrice) => 
    api.post(`${API_ENDPOINTS.PRICING.SIMULATE}/${productId}?new_price=${newPrice}`),
  
  getRecommendations: (productId) => 
    api.get(`${API_ENDPOINTS.PRICING.RECOMMENDATIONS}/${productId}`),
  
  trainRL: (productId, episodes = 100) => 
    api.post(`${API_ENDPOINTS.PRICING.TRAIN_RL}/${productId}?episodes=${episodes}`),
};