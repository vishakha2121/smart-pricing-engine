import pytest
import numpy as np
from app.models.price_elasticity import PriceElasticityModel

def test_elasticity_calculation():
    model = PriceElasticityModel()
    
    # Test data: price increase should decrease demand
    prices = np.array([100, 110, 90, 105, 95])
    demands = np.array([500, 450, 550, 470, 520])
    
    elasticity = model.calculate_elasticity(prices, demands)
    
    # Elasticity should be negative
    assert elasticity < 0
    assert isinstance(elasticity, float)

def test_demand_prediction():
    model = PriceElasticityModel()
    model.elasticity = -1.5
    
    demand = model.predict_demand(110, 100, 500)
    
    # Higher price should reduce demand
    assert demand < 500
    assert demand > 0

def test_optimal_price():
    model = PriceElasticityModel()
    model.elasticity = -2.0
    
    optimal = model.optimal_price(100, 500, 50)
    
    assert optimal > 50
    assert optimal < 200