import numpy as np
import pandas as pd
from app.models.price_elasticity import PriceElasticityModel
from app.config import settings
import joblib

def train_elasticity_model():
    """Train price elasticity model on synthetic data"""
    
    print("Training price elasticity model...")
    
    # Generate synthetic training data
    np.random.seed(42)
    n_samples = 1000
    
    # Base parameters
    base_price = 100
    true_elasticity = -1.5
    
    # Generate price points
    prices = base_price * (1 + np.random.uniform(-0.3, 0.3, n_samples))
    
    # Generate demand with noise
    demands = 1000 * (prices / base_price) ** true_elasticity
    demands = demands * np.random.normal(1, 0.1, n_samples)  # Add 10% noise
    demands = np.maximum(demands, 1)  # Ensure positive demand
    
    # Train model
    model = PriceElasticityModel()
    calculated_elasticity = model.calculate_elasticity(prices, demands)
    
    print(f"True elasticity: {true_elasticity}")
    print(f"Calculated elasticity: {calculated_elasticity:.3f}")
    
    # Save model
    model.save_model()
    print(f"Model saved to {settings.MODEL_ARTIFACTS_DIR / 'elasticity_model.pkl'}")
    
    return model

if __name__ == "__main__":
    train_elasticity_model()