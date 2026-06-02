import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from app.models.demand_forecast import DemandForecastModel
from app.config import settings

def generate_synthetic_demand_data(days: int = 365):
    """Generate synthetic demand data for training"""
    
    dates = [datetime.now() - timedelta(days=i) for i in range(days, 0, -1)]
    prices = []
    demands = []
    seasonality = []
    
    base_price = 100
    base_demand = 500
    elasticity = -1.5
    
    for i, date in enumerate(dates):
        # Price variation
        price_variation = 0.1 * np.sin(i * 2 * np.pi / 30)  # Monthly cycle
        price = base_price * (1 + price_variation + np.random.normal(0, 0.02))
        prices.append(price)
        
        # Seasonality
        month = date.month
        if month in [11, 12]:  # Holiday season
            seasonal_factor = 1.5
        elif month in [6, 7, 8]:  # Summer
            seasonal_factor = 1.2
        else:
            seasonal_factor = 1.0
        
        # Day of week effect
        dow = date.weekday()
        dow_factor = 1.3 if dow >= 5 else 1.0  # Weekend boost
        
        seasonality_factor = seasonal_factor * dow_factor
        seasonality.append(seasonality_factor)
        
        # Demand calculation
        price_ratio = price / base_price
        demand = base_demand * (price_ratio ** elasticity) * seasonality_factor
        demand = demand * np.random.normal(1, 0.1)  # Add noise
        demand = max(0, demand)
        demands.append(demand)
    
    return dates, prices, demands, seasonality

def train_demand_model():
    """Train demand forecast model"""
    
    print("Training demand forecast model...")
    
    # Generate training data
    dates, prices, demands, seasonality = generate_synthetic_demand_data(365)
    
    # Train model
    model = DemandForecastModel()
    accuracy = model.train(dates, prices, demands, seasonality)
    
    print(f"Model R² score: {accuracy:.3f}")
    
    # Test forecast
    future_prices = [100] * 30
    forecast = model.forecast(datetime.now(), 30, future_prices)
    
    print(f"Sample forecast for next 7 days: {forecast[:7]}")
    
    # Save model
    model.save_model()
    print(f"Model saved to {settings.MODEL_ARTIFACTS_DIR / 'demand_model.pkl'}")
    
    return model

if __name__ == "__main__":
    train_demand_model()