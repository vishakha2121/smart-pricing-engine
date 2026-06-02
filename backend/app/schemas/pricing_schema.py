from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class PriceOptimizationRequest(BaseModel):
    product_id: int
    current_price: float
    target_revenue: Optional[float] = None
    constraints: Optional[dict] = {"min_price": 0, "max_price": None}

class PriceRecommendation(BaseModel):
    product_id: int
    current_price: float
    recommended_price: float
    expected_demand: float
    expected_revenue: float
    revenue_increase_percent: float
    confidence_score: float
    elasticity_value: float
    reasoning: str

class PriceElasticityResponse(BaseModel):
    product_id: int
    elasticity_value: float
    interpretation: str  # Elastic, Inelastic, Unitary
    recommended_action: str
    confidence_interval: tuple

class DynamicPriceResponse(BaseModel):
    product_id: int
    optimal_price: float
    base_price: float
    price_change_percent: float
    predicted_demand: float
    predicted_revenue: float
    competitor_influence: float
    timestamp: datetime