import pytest
from app.models.demand_forecast import DemandForecastModel
from datetime import datetime, timedelta

def test_feature_creation():
    model = DemandForecastModel()
    
    dates = [datetime.now() + timedelta(days=i) for i in range(5)]
    prices = [100] * 5
    
    features = model.create_features(dates, prices)
    
    assert features.shape[0] == 5
    assert features.shape[1] == 7  # 7 features

def test_seasonality_detection():
    model = DemandForecastModel()
    
    # Create data with weekly pattern
    demand_data = [100, 120, 130, 140, 150, 200, 210] * 4  # Weekend peaks
    
    result = model.detect_seasonality(demand_data)
    
    assert "has_seasonality" in result
    assert isinstance(result["has_seasonality"], bool)