from app.models.demand_forecast import DemandForecastModel
from app.database import crud
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import numpy as np

class DemandService:
    def __init__(self):
        self.model = DemandForecastModel()
        self.model.load_model()
        
    def forecast_demand(self, db: Session, product_id: int, days_ahead: int = 30) -> dict:
        """Generate demand forecast for product"""
        
        # Get historical data
        demand_history = crud.get_demand_history(db, product_id, days=90)
        
        if len(demand_history) < 30:
            return {
                "error": "Insufficient historical data for forecasting",
                "minimum_days_required": 30,
                "days_available": len(demand_history)
            }
        
        product = crud.get_product(db, product_id)
        
        # Prepare historical data
        historical_dates = [record.date for record in demand_history]
        historical_prices = [record.price_at_time for record in demand_history]
        historical_demand = [record.quantity_sold for record in demand_history]
        seasonality_factors = [record.seasonality_factor for record in demand_history]
        
        # Train model if needed
        if not self.model.is_trained:
            accuracy = self.model.train(historical_dates, historical_prices, historical_demand, seasonality_factors)
        else:
            # Update model with latest data
            accuracy = self.model.train(historical_dates[-60:], historical_prices[-60:], 
                                       historical_demand[-60:], seasonality_factors[-60:])
        
        # Create future price scenario (assuming current price remains)
        future_prices = [product.current_price] * days_ahead
        
        # Get forecast
        start_date = datetime.now()
        forecast, confidence = self.model.forecast_with_confidence(start_date, days_ahead, future_prices)
        
        # Detect seasonality
        seasonality_info = self.model.detect_seasonality(historical_demand[-90:])
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "forecast_period": f"Next {days_ahead} days",
            "forecast_dates": [(start_date + timedelta(days=i)).isoformat() for i in range(days_ahead)],
            "forecasted_demand": [round(d, 0) for d in forecast],
            "confidence_intervals": [
                {"lower": round(ci[0], 0), "upper": round(ci[1], 0)} 
                for ci in confidence
            ],
            "total_forecasted_demand": round(sum(forecast), 0),
            "average_daily_demand": round(np.mean(forecast), 1),
            "model_accuracy": round(accuracy, 3) if accuracy else None,
            "seasonality_detected": seasonality_info["has_seasonality"],
            "peak_days": seasonality_info.get("peak_days", []),
            "recommendation": self._generate_recommendation(forecast, product.inventory_count)
        }
    
    def _generate_recommendation(self, forecast: list, current_inventory: int) -> str:
        total_forecast = sum(forecast)
        
        if total_forecast > current_inventory * 1.2:
            return "WARNING: Forecasted demand exceeds inventory by {:.0f}%. Consider increasing stock or raising prices.".format(
                (total_forecast - current_inventory) / current_inventory * 100
            )
        elif total_forecast < current_inventory * 0.5:
            return "Forecast shows low demand. Consider promotion or price reduction to clear inventory."
        else:
            return "Demand forecast is aligned with current inventory levels."
    
    def get_demand_patterns(self, db: Session, product_id: int) -> dict:
        """Analyze demand patterns and seasonality"""
        demand_history = crud.get_demand_history(db, product_id, days=90)
        
        if len(demand_history) < 30:
            return {"error": "Insufficient data"}
        
        # Weekly aggregation
        weekly_demand = {}
        for record in demand_history:
            dow = record.date.weekday()
            weekly_demand[dow] = weekly_demand.get(dow, 0) + record.quantity_sold
        
        # Monthly aggregation
        monthly_demand = {}
        for record in demand_history:
            month = record.date.month
            monthly_demand[month] = monthly_demand.get(month, 0) + record.quantity_sold
        
        # Find peak and low days
        avg_demand = np.mean([d.quantity_sold for d in demand_history])
        peak_days = []
        low_days = []
        
        for record in demand_history[-30:]:  # Last 30 days
            if record.quantity_sold > avg_demand * 1.3:
                peak_days.append(record.date.isoformat())
            elif record.quantity_sold < avg_demand * 0.7:
                low_days.append(record.date.isoformat())
        
        return {
            "product_id": product_id,
            "weekly_pattern": {
                "Monday": weekly_demand.get(0, 0),
                "Tuesday": weekly_demand.get(1, 0),
                "Wednesday": weekly_demand.get(2, 0),
                "Thursday": weekly_demand.get(3, 0),
                "Friday": weekly_demand.get(4, 0),
                "Saturday": weekly_demand.get(5, 0),
                "Sunday": weekly_demand.get(6, 0)
            },
            "monthly_pattern": {f"Month_{m}": monthly_demand.get(m, 0) for m in range(1, 13)},
            "peak_demand_days": peak_days[-10:],  # Last 10 peak days
            "low_demand_days": low_days[-10:],    # Last 10 low days
            "average_daily_demand": avg_demand,
            "demand_volatility": round(np.std([d.quantity_sold for d in demand_history]), 2)
        }