import api from './api';
import { API_ENDPOINTS } from '../utils/constants';

export const demandAPI = {
  getForecast: (productId, days = 30) => 
    api.get(`${API_ENDPOINTS.DEMAND.FORECAST}/${productId}?days=${days}`),
  
  getPatterns: (productId) => 
    api.get(`${API_ENDPOINTS.DEMAND.PATTERNS}/${productId}`),
  
  getInsights: (productId) => 
    api.get(`${API_ENDPOINTS.DEMAND.INSIGHTS}/${productId}`),
  
  getHistory: (productId, days = 90) => 
    api.get(`${API_ENDPOINTS.DEMAND.HISTORY}/${productId}?days=${days}`),
};