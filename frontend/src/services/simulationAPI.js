import api from './api';
import { API_ENDPOINTS } from '../utils/constants';

export const simulationAPI = {
  simulatePrice: (productId, newPrice) => 
    api.post(`${API_ENDPOINTS.SIMULATION.SIMULATE}/${productId}`, { new_price: newPrice }),
  
  getComprehensive: (productId) => 
    api.get(`${API_ENDPOINTS.SIMULATION.COMPREHENSIVE}/${productId}`),
  
  runWhatIf: (productId, priceRange) => 
    api.post(`${API_ENDPOINTS.SIMULATION.WHAT_IF}/${productId}`, priceRange),
  
  compareScenarios: (productId, prices) => 
    api.post(`${API_ENDPOINTS.SIMULATION.SCENARIOS}/${productId}`, { prices }),
};