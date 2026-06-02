#!/usr/bin/env python3
"""
Train all ML models for the pricing engine
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.ml.train_elasticity import train_elasticity_model
from backend.app.ml.train_demand import train_demand_model
from backend.app.ml.rl_agent import train_rl_agent
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def train_all_models():
    """Train all ML models"""
    
    logger.info("=" * 50)
    logger.info("Training Price Elasticity Model")
    logger.info("=" * 50)
    elasticity_model = train_elasticity_model()
    
    logger.info("\n" + "=" * 50)
    logger.info("Training Demand Forecast Model")
    logger.info("=" * 50)
    demand_model = train_demand_model()
    
    logger.info("\n" + "=" * 50)
    logger.info("Training RL Agent")
    logger.info("=" * 50)
    rl_agent = train_rl_agent(episodes=500)
    
    logger.info("\n" + "=" * 50)
    logger.info("All models trained successfully!")
    logger.info("=" * 50)

if __name__ == "__main__":
    train_all_models()