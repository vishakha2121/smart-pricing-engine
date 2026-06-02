from sqlalchemy.orm import Session
from app.database import models, connection
from datetime import datetime, timedelta
import random
import numpy as np

def seed_database(db: Session):
    """Seed database with sample data for testing"""
    
    # Create sample products
    products = [
        {"name": "Premium Airline Ticket - NYC to LAX", "category": "Airlines", "base_price": 450, "current_price": 450, "elasticity_score": 1.8, "demand_level": 100, "inventory_count": 200},
        {"name": "Business Class Flight - JFK to LHR", "category": "Airlines", "base_price": 1200, "current_price": 1200, "elasticity_score": 1.2, "demand_level": 80, "inventory_count": 50},
        {"name": "Economy Flight - DEL to BOM", "category": "Airlines", "base_price": 120, "current_price": 120, "elasticity_score": 2.2, "demand_level": 500, "inventory_count": 1000},
        {"name": "Luxury Hotel Suite - Downtown", "category": "Hotels", "base_price": 350, "current_price": 350, "elasticity_score": 1.5, "demand_level": 60, "inventory_count": 20},
        {"name": "Standard Hotel Room - Airport", "category": "Hotels", "base_price": 120, "current_price": 120, "elasticity_score": 2.0, "demand_level": 150, "inventory_count": 80},
        {"name": "Noise Cancelling Headphones", "category": "E-commerce", "base_price": 299, "current_price": 299, "elasticity_score": 1.6, "demand_level": 300, "inventory_count": 500},
        {"name": "Smart Watch Pro", "category": "E-commerce", "base_price": 399, "current_price": 399, "elasticity_score": 1.4, "demand_level": 250, "inventory_count": 400},
        {"name": "Wireless Earbuds", "category": "E-commerce", "base_price": 159, "current_price": 159, "elasticity_score": 1.9, "demand_level": 450, "inventory_count": 800},
    ]
    
    product_objects = []
    for product_data in products:
        product = models.Product(**product_data)
        db.add(product)
        db.flush()
        product_objects.append(product)
    
    # Generate demand history for last 90 days
    for product in product_objects:
        for days_ago in range(90, 0, -1):
            date = datetime.now() - timedelta(days=days_ago)
            
            # Simulate demand with seasonality and price effects
            elasticity = product.elasticity_score
            base_demand = product.demand_level
            
            # Add weekly seasonality
            weekday = date.weekday()
            seasonality = 1.2 if weekday >= 5 else 1.0  # Weekend effect
            
            # Add random variation
            random_factor = random.uniform(0.8, 1.2)
            
            # Simulate quantity sold based on price elasticity
            price_variation = random.uniform(-0.2, 0.2)  # Price varies by ±20%
            current_price = product.current_price * (1 + price_variation)
            
            # Demand = Base * (Price/BasePrice)^(-elasticity) * seasonality * random
            price_ratio = current_price / product.base_price
            demand = base_demand * (price_ratio ** (-elasticity)) * seasonality * random_factor
            quantity = int(demand)
            revenue = quantity * current_price
            
            demand_record = models.DemandHistory(
                product_id=product.id,
                date=date,
                quantity_sold=quantity,
                price_at_time=current_price,
                revenue=revenue,
                seasonality_factor=seasonality,
                promotion_flag=random.random() > 0.8
            )
            db.add(demand_record)
    
    # Generate competitor prices
    competitors = ["Travelocity", "Expedia", "Booking.com", "Amazon", "Walmart", "BestBuy", "Agoda", "Kayak"]
    
    for product in product_objects:
        for competitor in random.sample(competitors, 3):
            # Competitor price within ±15% of our price
            competitor_price = product.current_price * random.uniform(0.85, 1.15)
            competitor_record = models.CompetitorPrice(
                product_id=product.id,
                competitor_name=competitor,
                price=competitor_price,
                market_share=random.uniform(5, 30),
                price_position="higher" if competitor_price > product.current_price else "lower"
            )
            db.add(competitor_record)
    
    db.commit()
    print(f"✅ Seeded {len(product_objects)} products with demand history and competitor data")

if __name__ == "__main__":
    db = next(connection.get_db())
    seed_database(db)