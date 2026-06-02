import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures
import pandas as pd
from typing import Tuple, Dict
import joblib
from app.config import settings

class PriceElasticityModel:
    def __init__(self):
        self.model = None
        self.elasticity = None
        
    def calculate_elasticity(self, prices: np.ndarray, demands: np.ndarray) -> float:
        """Calculate price elasticity using log-log regression"""
        # Convert to log space
        log_prices = np.log(prices)
        log_demands = np.log(demands)
        
        # Remove infinite or NaN values
        mask = np.isfinite(log_prices) & np.isfinite(log_demands)
        log_prices = log_prices[mask]
        log_demands = log_demands[mask]
        
        if len(log_prices) < 2:
            return -1.0  # Default elastic
        
        # Linear regression
        self.model = LinearRegression()
        self.model.fit(log_prices.reshape(-1, 1), log_demands)
        
        # Elasticity is the coefficient
        self.elasticity = self.model.coef_[0]
        
        return self.elasticity
    
    def predict_demand(self, price: float, base_price: float, base_demand: float) -> float:
        """Predict demand given price change using elasticity"""
        if self.elasticity is None:
            self.elasticity = -1.5  # Default elastic
            
        price_ratio = price / base_price
        demand = base_demand * (price_ratio ** self.elasticity)
        return max(0, demand)
    
    def optimal_price(self, base_price: float, base_demand: float, 
                     marginal_cost: float, elasticity: float = None) -> float:
        """Calculate optimal price using markup formula"""
        e = elasticity if elasticity else self.elasticity
        if e is None or e >= -1:
            return base_price
            
        # Optimal price formula: P = MC * (e / (1 + e))
        optimal_price = marginal_cost * (e / (1 + e))
        
        # Ensure price isn't too far from base
        if optimal_price > base_price * 2:
            optimal_price = base_price * 1.5
        elif optimal_price < base_price * 0.5:
            optimal_price = base_price * 0.5
            
        return optimal_price
    
    def revenue_optimization_curve(self, prices: np.ndarray, 
                                   base_price: float, 
                                   base_demand: float) -> Dict:
        """Generate revenue curve for different price points"""
        revenues = []
        for price in prices:
            demand = self.predict_demand(price, base_price, base_demand)
            revenue = price * demand
            revenues.append(revenue)
        
        optimal_idx = np.argmax(revenues)
        
        return {
            "prices": prices.tolist(),
            "revenues": revenues,
            "optimal_price": prices[optimal_idx],
            "max_revenue": revenues[optimal_idx]
        }
    
    def get_elasticity_interpretation(self) -> str:
        """Interpret elasticity value"""
        if self.elasticity is None:
            return "Unknown"
        
        if self.elasticity < -1:
            return "Elastic - Demand is highly sensitive to price changes. Lower prices increase revenue."
        elif self.elasticity > -1:
            return "Inelastic - Demand is not sensitive to price changes. Higher prices increase revenue."
        else:
            return "Unitary - Revenue remains constant with price changes."
    
    def save_model(self, path: str = None):
        """Save model to disk"""
        if path is None:
            path = settings.MODEL_ARTIFACTS_DIR / "elasticity_model.pkl"
        joblib.dump({"model": self.model, "elasticity": self.elasticity}, path)
    
    def load_model(self, path: str = None):
        """Load model from disk"""
        if path is None:
            path = settings.MODEL_ARTIFACTS_DIR / "elasticity_model.pkl"
        try:
            data = joblib.load(path)
            self.model = data["model"]
            self.elasticity = data["elasticity"]
            return True
        except:
            return False