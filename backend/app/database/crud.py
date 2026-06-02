from sqlalchemy.orm import Session
from app.database import models
from datetime import datetime, timedelta
import json

# Product CRUD
def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_all_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Product).offset(skip).limit(limit).all()

def update_product_price(db: Session, product_id: int, new_price: float):
    product = get_product(db, product_id)
    if product:
        product.current_price = new_price
        product.updated_at = datetime.now()
        db.commit()
        db.refresh(product)
    return product

# Demand History CRUD
def add_demand_record(db: Session, product_id: int, quantity: int, price: float, revenue: float):
    demand_record = models.DemandHistory(
        product_id=product_id,
        quantity_sold=quantity,
        price_at_time=price,
        revenue=revenue
    )
    db.add(demand_record)
    db.commit()
    db.refresh(demand_record)
    return demand_record

def get_demand_history(db: Session, product_id: int, days: int = 30):
    cutoff_date = datetime.now() - timedelta(days=days)
    return db.query(models.DemandHistory).filter(
        models.DemandHistory.product_id == product_id,
        models.DemandHistory.date >= cutoff_date
    ).order_by(models.DemandHistory.date).all()

# Competitor CRUD
def add_competitor_price(db: Session, product_id: int, competitor_name: str, price: float):
    competitor_record = models.CompetitorPrice(
        product_id=product_id,
        competitor_name=competitor_name,
        price=price
    )
    db.add(competitor_record)
    db.commit()
    db.refresh(competitor_record)
    return competitor_record

def get_competitor_prices(db: Session, product_id: int):
    return db.query(models.CompetitorPrice).filter(
        models.CompetitorPrice.product_id == product_id
    ).order_by(models.CompetitorPrice.timestamp.desc()).limit(10).all()

# Simulation CRUD
def save_simulation(db: Session, simulation_data: dict):
    simulation = models.Simulation(**simulation_data)
    db.add(simulation)
    db.commit()
    db.refresh(simulation)
    return simulation

def get_simulations(db: Session, product_id: int, limit: int = 50):
    return db.query(models.Simulation).filter(
        models.Simulation.product_id == product_id
    ).order_by(models.Simulation.timestamp.desc()).limit(limit).all()

# Revenue Log CRUD
def add_revenue_log(db: Session, product_id: int, actual: float, predicted: float, price: float):
    revenue_log = models.RevenueLog(
        product_id=product_id,
        actual_revenue=actual,
        predicted_revenue=predicted,
        price_optimized=price,
        optimization_algorithm="RL_Dynamic"
    )
    db.add(revenue_log)
    db.commit()
    return revenue_log

# Elasticity Score CRUD
def save_elasticity_score(db: Session, product_id: int, elasticity: float, method: str, r2: float = None):
    elasticity_score = models.ElasticityScore(
        product_id=product_id,
        elasticity_value=elasticity,
        method_used=method,
        r_squared=r2
    )
    db.add(elasticity_score)
    db.commit()
    return elasticity_score

# RL Action CRUD
def save_rl_action(db: Session, state: dict, action: str, reward: float, next_state: dict, episode: int, step: int):
    rl_action = models.RLAction(
        state_features=json.dumps(state),
        action_taken=action,
        reward_received=reward,
        next_state=json.dumps(next_state),
        episode=episode,
        step_count=step
    )
    db.add(rl_action)
    db.commit()
    return rl_action