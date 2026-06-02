from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.connection import get_db
from app.services.competitor_service import CompetitorService
from app.services.gemini_service import GeminiService
from app.database import crud

router = APIRouter()
competitor_service = CompetitorService()
gemini_service = GeminiService()

@router.get("/analysis/{product_id}")
def get_competitor_analysis(product_id: int, db: Session = Depends(get_db)):
    """Get comprehensive competitor analysis"""
    result = competitor_service.analyze_competitors(db, product_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@router.get("/price-war/{product_id}")
def check_price_war(product_id: int, db: Session = Depends(get_db)):
    """Check for price war indicators"""
    result = competitor_service.get_price_war_alert(db, product_id)
    return result

@router.post("/add/{product_id}")
def add_competitor_price(
    product_id: int,
    competitor_name: str,
    price: float,
    db: Session = Depends(get_db)
):
    """Manually add competitor price data"""
    result = crud.add_competitor_price(db, product_id, competitor_name, price)
    return {
        "message": "Competitor price added",
        "product_id": product_id,
        "competitor": competitor_name,
        "price": price
    }

@router.get("/strategy/{product_id}")
def get_competitive_strategy(product_id: int, db: Session = Depends(get_db)):
    """Get AI-powered competitive strategy recommendation"""
    
    # Get analysis first
    analysis = competitor_service.analyze_competitors(db, product_id)
    if "error" in analysis:
        raise HTTPException(status_code=404, detail=analysis["error"])
    
    product = crud.get_product(db, product_id)
    
    # Get AI strategy
    ai_strategy = gemini_service.get_competitive_strategy(
        product.name if product else "Product",
        analysis.get("market_position", "competitive"),
        analysis.get("price_index", 1.0)
    )
    
    return {
        "analysis": analysis,
        "ai_strategy_recommendation": ai_strategy,
        "pricing_strategies": analysis.get("recommended_strategies", {})
    }