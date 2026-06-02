from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.services.demand_service import DemandService
from app.services.gemini_service import GeminiService

router = APIRouter()
demand_service = DemandService()
gemini_service = GeminiService()

@router.get("/forecast/{product_id}")
def forecast_demand(
    product_id: int,
    days: int = Query(30, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """Get demand forecast for product"""
    result = demand_service.forecast_demand(db, product_id, days)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.get("/patterns/{product_id}")
def get_demand_patterns(product_id: int, db: Session = Depends(get_db)):
    """Get demand patterns and seasonality"""
    result = demand_service.get_demand_patterns(db, product_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.get("/insights/{product_id}")
def get_demand_insights(product_id: int, db: Session = Depends(get_db)):
    """Get AI-powered demand insights"""
    
    # Get forecast first
    forecast = demand_service.forecast_demand(db, product_id, 30)
    if "error" in forecast:
        raise HTTPException(status_code=404, detail=forecast["error"])
    
    # Get product name
    from app.database import crud
    product = crud.get_product(db, product_id)
    
    # Get Gemini insights
    ai_insight = gemini_service.get_demand_explanation(forecast, product.name if product else "Product")
    
    return {
        "forecast": forecast,
        "ai_insights": ai_insight
    }

@router.get("/history/{product_id}")
def get_demand_history(
    product_id: int,
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db)
):
    """Get historical demand data"""
    from app.database import crud
    history = crud.get_demand_history(db, product_id, days)
    
    if not history:
        raise HTTPException(status_code=404, detail="No demand history found")
    
    return {
        "product_id": product_id,
        "days": days,
        "data": [
            {
                "date": h.date.isoformat(),
                "quantity_sold": h.quantity_sold,
                "price": h.price_at_time,
                "revenue": h.revenue,
                "seasonality": h.seasonality_factor
            }
            for h in history
        ]
    }