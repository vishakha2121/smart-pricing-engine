from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import Dict, List
from app.database.connection import get_db
from app.services.revenue_service import RevenueService
from app.schemas.simulation_schema import SimulationRequest, SimulationResult, WhatIfAnalysis

router = APIRouter()
revenue_service = RevenueService()

@router.post("/simulate/{product_id}")
def simulate_price(
    product_id: int,
    new_price: float = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Simulate a specific price change"""
    result = revenue_service.simulate_price_revenue(db, product_id, new_price)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.get("/comprehensive/{product_id}")
def get_comprehensive_simulation(product_id: int, db: Session = Depends(get_db)):
    """Run comprehensive simulation with multiple scenarios"""
    result = revenue_service.run_comprehensive_simulation(db, product_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.post("/what-if/{product_id}")
def what_if_analysis(
    product_id: int,
    price_range: Dict[str, float] = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Run what-if analysis over price range"""
    
    from app.database import crud
    product = crud.get_product(db, product_id)
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Get current demand
    demand_history = crud.get_demand_history(db, product_id, days=30)
    current_demand = sum([d.quantity_sold for d in demand_history]) / len(demand_history) if demand_history else product.demand_level
    
    from app.models.revenue_simulator import RevenueSimulator
    simulator = RevenueSimulator()
    
    what_if = simulator.run_what_if_analysis(
        product.current_price,
        current_demand,
        (price_range.get("min", product.current_price * 0.5), 
         price_range.get("max", product.current_price * 1.5)),
        price_range.get("points", 20)
    )
    
    return what_if

@router.get("/scenarios/{product_id}")
def get_scenario_comparison(
    product_id: int,
    prices: List[float] = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Compare multiple pricing scenarios"""
    from app.database import crud
    product = crud.get_product(db, product_id)
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    demand_history = crud.get_demand_history(db, product_id, days=30)
    current_demand = sum([d.quantity_sold for d in demand_history]) / len(demand_history) if demand_history else product.demand_level
    
    scenarios = [{"name": f"Price ${p}", "price": p, "elasticity": product.elasticity_score} for p in prices]
    
    from app.models.revenue_simulator import RevenueSimulator
    simulator = RevenueSimulator()
    
    comparison = simulator.compare_scenarios(
        product.current_price,
        current_demand,
        scenarios
    )
    
    return comparison