from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any
from datetime import datetime, timedelta
from app.database.connection import get_db
from app.database import crud, models
from sqlalchemy import func

router = APIRouter()

@router.get("/summary")
def get_dashboard_summary(db: Session = Depends(get_db)):
    """Get overall dashboard summary"""
    
    # Get counts
    total_products = db.query(models.Product).count()
    total_revenue = db.query(func.sum(models.RevenueLog.actual_revenue)).scalar() or 0
    
    # Get last 7 days revenue
    week_ago = datetime.now() - timedelta(days=7)
    recent_revenue = db.query(func.sum(models.RevenueLog.actual_revenue)).filter(
        models.RevenueLog.date >= week_ago
    ).scalar() or 0
    
    # Get average elasticity
    avg_elasticity = db.query(func.avg(models.ElasticityScore.elasticity_value)).scalar() or -1.0
    
    # Get products needing attention (low inventory)
    low_inventory_products = db.query(models.Product).filter(
        models.Product.inventory_count < 100
    ).count()
    
    return {
        "total_products": total_products,
        "total_revenue_30d": total_revenue,
        "revenue_last_7d": recent_revenue,
        "avg_price_elasticity": round(avg_elasticity, 3),
        "products_low_inventory": low_inventory_products,
        "active_simulations": db.query(models.Simulation).filter(
            models.Simulation.timestamp >= week_ago
        ).count(),
        "timestamp": datetime.now().isoformat()
    }

@router.get("/revenue-trend")
def get_revenue_trend(days: int = 30, db: Session = Depends(get_db)):
    """Get revenue trend data for charts"""
    
    start_date = datetime.now() - timedelta(days=days)
    
    revenue_data = db.query(
        models.RevenueLog.date,
        func.sum(models.RevenueLog.actual_revenue).label('actual'),
        func.sum(models.RevenueLog.predicted_revenue).label('predicted')
    ).filter(
        models.RevenueLog.date >= start_date
    ).group_by(
        models.RevenueLog.date
    ).order_by(
        models.RevenueLog.date
    ).all()
    
    return {
        "dates": [r.date.isoformat() for r in revenue_data],
        "actual_revenue": [float(r.actual) for r in revenue_data],
        "predicted_revenue": [float(r.predicted) for r in revenue_data]
    }

@router.get("/top-products")
def get_top_products(limit: int = 5, db: Session = Depends(get_db)):
    """Get top performing products by revenue"""
    
    top_products = db.query(
        models.Product.id,
        models.Product.name,
        models.Product.current_price,
        func.sum(models.RevenueLog.actual_revenue).label('total_revenue')
    ).join(
        models.RevenueLog, models.Product.id == models.RevenueLog.product_id
    ).group_by(
        models.Product.id
    ).order_by(
        func.sum(models.RevenueLog.actual_revenue).desc()
    ).limit(limit).all()
    
    return [
        {
            "id": p.id,
            "name": p.name,
            "current_price": p.current_price,
            "total_revenue": float(p.total_revenue)
        }
        for p in top_products
    ]

@router.get("/alerts")
def get_alerts(db: Session = Depends(get_db)):
    """Get system alerts and notifications"""
    
    alerts = []
    
    # Check low inventory
    low_inventory = db.query(models.Product).filter(
        models.Product.inventory_count < 100
    ).all()
    
    for product in low_inventory:
        alerts.append({
            "type": "warning",
            "severity": "high",
            "message": f"Low inventory alert: {product.name} has only {product.inventory_count} units left",
            "product_id": product.id,
            "timestamp": datetime.now().isoformat()
        })
    
    # Check high elasticity
    high_elasticity = db.query(models.ElasticityScore).filter(
        models.ElasticityScore.elasticity_value < -2
    ).order_by(
        models.ElasticityScore.calculated_date.desc()
    ).first()
    
    if high_elasticity:
        product = db.query(models.Product).filter(models.Product.id == high_elasticity.product_id).first()
        if product:
            alerts.append({
                "type": "info",
                "severity": "medium",
                "message": f"High price sensitivity detected for {product.name} (elasticity: {high_elasticity.elasticity_value:.2f})",
                "product_id": product.id,
                "timestamp": datetime.now().isoformat()
            })
    
    return alerts

@router.get("/performance-metrics")
def get_performance_metrics(db: Session = Depends(get_db)):
    """Get key performance metrics"""
    
    # Revenue accuracy (predicted vs actual)
    revenue_logs = db.query(models.RevenueLog).filter(
        models.RevenueLog.date >= datetime.now() - timedelta(days=30)
    ).all()
    
    if revenue_logs:
        mape = sum(abs((log.actual_revenue - log.predicted_revenue) / log.actual_revenue) 
                   for log in revenue_logs) / len(revenue_logs) * 100
    else:
        mape = 0
    
    # RL performance
    rl_actions = db.query(models.RLAction).count()
    
    # Simulation accuracy
    simulations = db.query(models.Simulation).count()
    
    return {
        "forecast_accuracy_mape": round(100 - mape, 2) if mape > 0 else 0,
        "total_rl_actions": rl_actions,
        "total_simulations_run": simulations,
        "avg_reward_per_action": db.query(func.avg(models.RLAction.reward_received)).scalar() or 0,
        "model_last_trained": "Today"  # Could track actual last training date
    }