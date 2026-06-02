import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
import pandas as pd
from datetime import datetime, timedelta
from typing import List, Dict, Tuple
import joblib
from app.config import settings

class DemandForecastModel:
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()
        self.is_trained = False
        
    def create_features(self, dates: List[datetime], prices: List[float], 
                        seasonality_factors: List[float] = None) -> np.ndarray:
        """Create features for demand prediction"""
        features = []
        
        for i, date in enumerate(dates):
            # Time-based features
            day_of_week = date.weekday()
            day_of_month = date.day
            month = date.month
            is_weekend = 1 if day_of_week >= 5 else 0
            is_holiday = 1 if month == 12 and day_of_month in [24, 25, 31] else 0
            
            # Price feature
            price = prices[i] if i < len(prices) else prices[-1]
            
            # Seasonality
            seasonality = seasonality_factors[i] if seasonality_factors and i < len(seasonality_factors) else 1.0
            
            features.append([
                day_of_week,
                day_of_month,
                month,
                is_weekend,
                is_holiday,
                price,
                seasonality
            ])
            
        return np.array(features)
    
    def train(self, historical_dates: List[datetime], historical_prices: List[float], 
              historical_demand: List[float], seasonality: List[float] = None):
        """Train the demand forecast model"""
        X = self.create_features(historical_dates, historical_prices, seasonality)
        y = np.array(historical_demand)
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train model
        self.model.fit(X_scaled, y)
        self.is_trained = True
        
        return self.model.score(X_scaled, y)  # Return R² score
    
    def forecast(self, start_date: datetime, days_ahead: int, 
                 future_prices: List[float], seasonality: List[float] = None) -> List[float]:
        """Forecast demand for future dates"""
        if not self.is_trained:
            return [100] * days_ahead  # Default demand
            
        future_dates = [start_date + timedelta(days=i) for i in range(days_ahead)]
        
        # Repeat last price if not enough provided
        if len(future_prices) < days_ahead:
            future_prices = future_prices + [future_prices[-1]] * (days_ahead - len(future_prices))
        
        # Create features
        X_future = self.create_features(future_dates, future_prices, seasonality)
        X_future_scaled = self.scaler.transform(X_future)
        
        # Predict
        predictions = self.model.predict(X_future_scaled)
        
        return [max(0, pred) for pred in predictions]
    
    def forecast_with_confidence(self, start_date: datetime, days_ahead: int,
                                future_prices: List[float]) -> Tuple[List[float], List[Tuple[float, float]]]:
        """Forecast with confidence intervals using bootstrapping"""
        predictions = self.forecast(start_date, days_ahead, future_prices)
        
        # Simple confidence interval (could be improved with quantile regression)
        std_dev = np.std(predictions) * 0.1  # 10% standard deviation assumption
        confidence_intervals = [(pred - 1.96*std_dev, pred + 1.96*std_dev) for pred in predictions]
        
        return predictions, confidence_intervals
    
    def detect_seasonality(self, demand_history: List[float]) -> Dict:
        """Detect seasonal patterns in demand"""
        n = len(demand_history)
        
        if n < 7:
            return {"has_seasonality": False}
        
        # Simple seasonality detection by looking at weekly patterns
        weekly_avg = []
        for i in range(0, min(28, n), 7):
            week_data = demand_history[i:i+7]
            if len(week_data) == 7:
                weekly_avg.append(np.mean(week_data))
        
        if len(weekly_avg) > 1:
            variation = np.std(weekly_avg) / np.mean(weekly_avg)
            has_seasonality = variation > 0.15
        else:
            has_seasonality = False
        
        return {
            "has_seasonality": has_seasonality,
            "seasonal_strength": variation if len(weekly_avg) > 1 else 0,
            "peak_days": self._find_peak_days(demand_history[-28:]) if len(demand_history) >= 28 else []
        }
    
    def _find_peak_days(self, demand_data: List[float]) -> List[int]:
        """Find peak demand days in the last 4 weeks"""
        if len(demand_data) < 28:
            return []
            
        weekly_pattern = []
        for i in range(7):
            day_values = [demand_data[i + j*7] for j in range(4) if i + j*7 < len(demand_data)]
            weekly_pattern.append(np.mean(day_values))
        
        peak_days = []
        threshold = np.mean(weekly_pattern) + np.std(weekly_pattern)
        for i, val in enumerate(weekly_pattern):
            if val > threshold:
                peak_days.append(i)
                
        return peak_days
    
    def save_model(self, path: str = None):
        """Save model to disk"""
        if path is None:
            path = settings.MODEL_ARTIFACTS_DIR / "demand_model.pkl"
        joblib.dump({
            "model": self.model,
            "scaler": self.scaler,
            "is_trained": self.is_trained
        }, path)
    
    def load_model(self, path: str = None):
        """Load model from disk"""
        if path is None:
            path = settings.MODEL_ARTIFACTS_DIR / "demand_model.pkl"
        try:
            data = joblib.load(path)
            self.model = data["model"]
            self.scaler = data["scaler"]
            self.is_trained = data["is_trained"]
            return True
        except:
            return False