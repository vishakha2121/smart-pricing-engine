from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class SimulationRequest(BaseModel):
    product_id: int
    price_change_percent: float
    duration_days: int = 30
    include_competitor_reaction: bool = True

class SimulationResult(BaseModel):
    product_id: int
    simulated_price: float
    current_price: float
    price_change_percent: float
    predicted_demand: float
    predicted_revenue: float
    current_revenue: float
    revenue_impact: float
    revenue_impact_percent: float
    confidence_interval: tuple
    recommendation: str

class WhatIfAnalysis(BaseModel):
    product_id: int
    price_points: List[float]
    demand_at_prices: List[float]
    revenue_at_prices: List[float]
    optimal_price: float
    max_revenue: float
    elasticity_curve: dict

class ScenarioComparison(BaseModel):
    scenario_name: str
    price: float
    demand: float
    revenue: float
    market_share: float
    profit_margin: float