from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.connection import get_db
from app.services.elasticity_service import ElasticityService
from app.services.rl_service import RLService
from app.services.revenue_service import RevenueService
from app.schemas.pricing_schema import (
    PriceOptimizationRequest,
    PriceRecommendation,
    DynamicPriceResponse
)

router = APIRouter()
elasticity_service = ElasticityService()
rl_service = RLService()
revenue_service = RevenueService()

@router.get("/elasticity/{product_id}")
def get_price_elasticity(product_id: int, db: Session = Depends(get_db)):
    """Get price elasticity for a product"""
    result = elasticity_service.calculate_product_elasticity(db, product_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.get("/elasticity/{product_id}/insights")
def get_elasticity_insights(product_id: int, db: Session = Depends(get_db)):
    """Get detailed elasticity insights"""
    result = elasticity_service.get_elasticity_insights(db, product_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.post("/optimize/rl/{product_id}")
def optimize_price_rl(product_id: int, db: Session = Depends(get_db)):
    """Get optimal price using Reinforcement Learning"""
    result = rl_service.get_optimal_price_rl(db, product_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.post("/simulate/{product_id}")
def simulate_price_change(product_id: int, new_price: float, db: Session = Depends(get_db)):
    """Simulate revenue impact of price change"""
    result = revenue_service.simulate_price_revenue(db, product_id, new_price)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.post("/train-rl/{product_id}")
def train_rl_model(product_id: int, episodes: int = 100, db: Session = Depends(get_db)):
    """Train RL agent for product"""
    result = rl_service.train_rl_agent(db, product_id, episodes)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.get("/recommendations/{product_id}")
def get_price_recommendations(product_id: int, db: Session = Depends(get_db)):
    """Get comprehensive price recommendations"""
    
    # Get all analyses
    elasticity = elasticity_service.calculate_product_elasticity(db, product_id)
    rl_result = rl_service.get_optimal_price_rl(db, product_id)
    simulation = revenue_service.run_comprehensive_simulation(db, product_id)
    
    if "error" in elasticity or "error" in rl_result or "error" in simulation:
        raise HTTPException(status_code=404, detail="Product not found or insufficient data")
    
    return {
        "product_id": product_id,
        "elasticity_analysis": elasticity,
        "rl_optimization": rl_result,
        "simulation_analysis": simulation,
        "final_recommendation": {
            "recommended_price": rl_result.get("recommended_price", simulation.get("optimal_scenario", {}).get("price")),
            "confidence": rl_result.get("confidence_score", 0.7),
            "expected_revenue_impact": simulation.get("optimal_scenario", {}).get("revenue_change_pct", 0),
            "strategy": "Dynamic RL-based pricing with elasticity adjustment"
        }
    }