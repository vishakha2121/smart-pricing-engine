from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey
from sqlalchemy.sql import func
from app.database.connection import Base

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False)
    base_price = Column(Float, nullable=False)
    current_price = Column(Float, nullable=False)
    elasticity_score = Column(Float, default=1.0)
    demand_level = Column(Float, default=100.0)
    inventory_count = Column(Integer, default=1000)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class DemandHistory(Base):
    __tablename__ = "demand_history"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    date = Column(DateTime(timezone=True), server_default=func.now())
    quantity_sold = Column(Integer, nullable=False)
    price_at_time = Column(Float, nullable=False)
    revenue = Column(Float, nullable=False)
    seasonality_factor = Column(Float, default=1.0)
    promotion_flag = Column(Boolean, default=False)
    competitor_avg_price = Column(Float, nullable=True)

class CompetitorPrice(Base):
    __tablename__ = "competitor_prices"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    competitor_name = Column(String(200), nullable=False)
    price = Column(Float, nullable=False)
    market_share = Column(Float, default=0.0)
    price_position = Column(String(50))
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class Simulation(Base):
    __tablename__ = "simulations"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    simulated_price = Column(Float, nullable=False)
    predicted_demand = Column(Float, nullable=False)
    predicted_revenue = Column(Float, nullable=False)
    confidence_interval_lower = Column(Float)
    confidence_interval_upper = Column(Float)
    rl_action_taken = Column(String(50))
    reward_value = Column(Float)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class RevenueLog(Base):
    __tablename__ = "revenue_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    date = Column(DateTime(timezone=True), server_default=func.now())
    actual_revenue = Column(Float, nullable=False)
    predicted_revenue = Column(Float, nullable=False)
    price_optimized = Column(Float, nullable=False)
    optimization_algorithm = Column(String(100))

class ElasticityScore(Base):
    __tablename__ = "elasticity_scores"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    calculated_date = Column(DateTime(timezone=True), server_default=func.now())
    elasticity_value = Column(Float, nullable=False)
    method_used = Column(String(100))
    sample_size = Column(Integer)
    r_squared = Column(Float)
    p_value = Column(Float)

class RLAction(Base):
    __tablename__ = "rl_actions"
    
    id = Column(Integer, primary_key=True, index=True)
    state_features = Column(Text)  # JSON string
    action_taken = Column(String(50))
    reward_received = Column(Float)
    next_state = Column(Text)  # JSON string
    episode = Column(Integer)
    step_count = Column(Integer)
    q_value = Column(Float)