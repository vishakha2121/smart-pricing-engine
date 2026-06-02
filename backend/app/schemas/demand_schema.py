from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DemandForecastRequest(BaseModel):
    product_id: int
    days_ahead: int = 30
    include_seasonality: bool = True

class DemandForecastResponse(BaseModel):
    product_id: int
    forecast_dates: List[str]
    forecasted_demand: List[float]
    confidence_intervals: List[dict]
    seasonality_factors: dict
    model_accuracy: float

class DemandHistoryResponse(BaseModel):
    product_id: int
    date: datetime
    quantity_sold: int
    price_at_time: float
    revenue: float
    seasonality_factor: float

class DemandPattern(BaseModel):
    product_id: int
    peak_demand_days: List[str]
    low_demand_days: List[str]
    weekly_pattern: dict
    monthly_pattern: dict
    price_sensitivity: float