import pytest
from app.models.rl_optimizer import PricingRLAgent

def test_agent_initialization():
    agent = PricingRLAgent()
    
    assert agent.action_size == 11
    assert agent.epsilon == 1.0
    assert len(agent.actions) == 11

def test_action_selection():
    agent = PricingRLAgent()
    
    state = {
        "current_price": 100,
        "demand_level": 500,
        "inventory": 1000,
        "competitor_avg": 95,
        "seasonality": 1.0,
        "day_of_week": 0,
        "elasticity": -1.5
    }
    
    price_change, action_idx = agent.get_action(state, training=False)
    
    assert -0.5 <= price_change <= 0.5
    assert 0 <= action_idx < agent.action_size

def test_reward_calculation():
    agent = PricingRLAgent()
    
    reward = agent.calculate_reward(110, 100, 450, 49500, 1000, {})
    
    assert isinstance(reward, float)