#!/usr/bin/env python3
"""
Generate additional mock data for testing and demo
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import random
import pandas as pd
from datetime import datetime, timedelta
from backend.app.database.connection import SessionLocal
from backend.app.database import models
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def generate_mock_data():
    """Generate additional mock data"""
    
    db = SessionLocal()
    
    try:
        products = db.query(models.Product).all()
        
        # Generate additional demand history
        logger.info("Generating additional demand data...")
        for product in products:
            for days_ago in range(30, 60):
                date = datetime.now() - timedelta(days=days_ago)
                
                # Skip if data already exists
                existing = db.query(models.DemandHistory).filter(
                    models.DemandHistory.product_id == product.id,
                    models.DemandHistory.date == date.date()
                ).first()
                
                if existing:
                    continue
                
                # Generate realistic demand
                seasonality = 1.2 if date.month in [11, 12] else 1.0
                weekend_boost = 1.3 if date.weekday() >= 5 else 1.0
                price_variation = random.uniform(0.9, 1.1)
                price = product.base_price * price_variation
                
                demand = product.demand_level * (price / product.base_price) ** product.elasticity_score
                demand = demand * seasonality * weekend_boost * random.uniform(0.85, 1.15)
                demand = max(1, int(demand))
                
                demand_record = models.DemandHistory(
                    product_id=product.id,
                    date=date,
                    quantity_sold=demand,
                    price_at_time=price,
                    revenue=price * demand,
                    seasonality_factor=seasonality * weekend_boost,
                    day_of_week=date.weekday()
                )
                db.add(demand_record)
        
        db.commit()
        logger.info("Mock data generation complete!")
        
    except Exception as e:
        logger.error(f"Error generating mock data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    generate_mock_data()