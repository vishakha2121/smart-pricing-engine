from app.models.price_elasticity import PriceElasticityModel
from app.database import crud
from sqlalchemy.orm import Session
import numpy as np

class ElasticityService:
    def __init__(self):
        self.model = PriceElasticityModel()
        self.model.load_model()
        
    def calculate_product_elasticity(self, db: Session, product_id: int) -> dict:
        """Calculate price elasticity for a specific product"""
        
        # Get demand history
        demand_history = crud.get_demand_history(db, product_id, days=60)
        
        if len(demand_history) < 5:
            return {
                "product_id": product_id,
                "elasticity": -1.0,
                "interpretation": "Insufficient data for accurate elasticity calculation",
                "recommended_action": "Collect more data"
            }
        
        # Extract prices and demands
        prices = [record.price_at_time for record in demand_history]
        demands = [record.quantity_sold for record in demand_history]
        
        # Calculate elasticity
        elasticity = self.model.calculate_elasticity(np.array(prices), np.array(demands))
        
        # Save to database
        crud.save_elasticity_score(db, product_id, elasticity, "log_log_regression")
        
        # Update product table
        product = crud.get_product(db, product_id)
        if product:
            product.elasticity_score = elasticity
            db.commit()
        
        # Get interpretation
        self.model.elasticity = elasticity
        interpretation = self.model.get_elasticity_interpretation()
        
        # Recommended action
        if elasticity < -1:
            action = "Consider lowering price to increase total revenue"
        elif elasticity > -1:
            action = "Consider raising price to increase total revenue"
        else:
            action = "Price is optimal for revenue maximization"
        
        return {
            "product_id": product_id,
            "elasticity": round(elasticity, 3),
            "interpretation": interpretation,
            "recommended_action": action,
            "data_points_used": len(demand_history)
        }
    
    def get_elasticity_insights(self, db: Session, product_id: int) -> dict:
        """Get detailed elasticity insights"""
        product = crud.get_product(db, product_id)
        
        if not product:
            return {"error": "Product not found"}
        
        # Get recent elasticity scores
        elasticity_scores = db.query(crud.models.ElasticityScore).filter(
            crud.models.ElasticityScore.product_id == product_id
        ).order_by(crud.models.ElasticityScore.calculated_date.desc()).limit(5).all()
        
        if not elasticity_scores:
            return self.calculate_product_elasticity(db, product_id)
        
        latest = elasticity_scores[0]
        
        # Get demand data for visualization
        demand_history = crud.get_demand_history(db, product_id, days=30)
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "current_elasticity": latest.elasticity_value,
            "elasticity_trend": [e.elasticity_value for e in elasticity_scores[::-1]],
            "interpretation": self._interpret_elasticity(latest.elasticity_value),
            "revenue_implications": self._revenue_implications(latest.elasticity_value),
            "recent_demand_data": [
                {"date": d.date.isoformat(), "price": d.price_at_time, "demand": d.quantity_sold}
                for d in demand_history[-30:]
            ]
        }
    
    def _interpret_elasticity(self, elasticity: float) -> str:
        if elasticity < -1.5:
            return "Highly Elastic - Demand is very sensitive to price"
        elif elasticity < -1:
            return "Elastic - Demand is sensitive to price"
        elif elasticity < -0.5:
            return "Somewhat Inelastic - Demand is somewhat insensitive"
        elif elasticity < 0:
            return "Inelastic - Demand is insensitive to price"
        else:
            return "Positive Elasticity - Unusual pattern"
    
    def _revenue_implications(self, elasticity: float) -> dict:
        if elasticity < -1:
            return {
                "price_decrease": "Increase revenue",
                "price_increase": "Decrease revenue",
                "optimal_strategy": "Competitive pricing or discounts"
            }
        elif elasticity > -1:
            return {
                "price_decrease": "Decrease revenue",
                "price_increase": "Increase revenue",
                "optimal_strategy": "Premium pricing strategy"
            }
        else:
            return {
                "price_decrease": "No revenue change",
                "price_increase": "No revenue change",
                "optimal_strategy": "Revenue neutral - optimize for other metrics"
            }