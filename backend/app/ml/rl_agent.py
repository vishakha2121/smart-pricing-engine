import numpy as np
from app.models.rl_optimizer import PricingRLAgent
from app.config import settings

def train_rl_agent(episodes: int = 500):
    """Train RL agent on simulated environment"""
    
    print(f"Training RL agent for {episodes} episodes...")
    
    agent = PricingRLAgent()
    
    # Simulated environment
    class SimulatedEnvironment:
        def __init__(self):
            self.price = 100
            self.base_demand = 500
            self.elasticity = -1.5
            self.inventory = 1000
            self.step_count = 0
            
        def step(self, action_pct):
            # Apply price change
            old_price = self.price
            self.price *= (1 + action_pct)
            self.price = max(self.price, 50)  # Min price
            self.price = min(self.price, 200)  # Max price
            
            # Calculate demand
            price_ratio = self.price / 100
            demand = self.base_demand * (price_ratio ** self.elasticity)
            demand = max(0, demand)
            
            # Calculate revenue
            revenue = self.price * demand
            
            # Update inventory
            self.inventory -= demand * 0.1  # Simulate sales
            self.step_count += 1
            
            # Calculate reward
            reward = revenue / 1000  # Normalize
            
            # Penalize if inventory gets too low
            if self.inventory < 100:
                reward -= 1
            
            done = self.step_count >= 100 or self.inventory <= 0
            
            return {
                "current_price": self.price,
                "demand_level": demand,
                "inventory": self.inventory,
                "competitor_avg": self.price * 0.95,  # Simplified
                "seasonality": 1.0,
                "day_of_week": self.step_count % 7,
                "elasticity": self.elasticity
            }, reward, done
    
    env = SimulatedEnvironment()
    training_rewards = []
    
    for episode in range(episodes):
        env = SimulatedEnvironment()  # Reset environment
        state = {
            "current_price": env.price,
            "demand_level": env.base_demand,
            "inventory": env.inventory,
            "competitor_avg": env.price * 0.95,
            "seasonality": 1.0,
            "day_of_week": 0,
            "elasticity": env.elasticity
        }
        
        total_reward = 0
        
        for step in range(100):
            # Get action
            price_change, action_idx = agent.get_action(state, training=True)
            
            # Take action in environment
            next_state, reward, done = env.step(price_change)
            
            # Store experience
            agent.remember(state, action_idx, reward, next_state, done)
            
            # Train
            agent.replay()
            
            total_reward += reward
            state = next_state
            
            if done:
                break
        
        training_rewards.append(total_reward)
        
        if episode % 50 == 0:
            print(f"Episode {episode}, Total Reward: {total_reward:.2f}, Epsilon: {agent.epsilon:.3f}")
    
    # Save trained model
    agent.save_model()
    print(f"RL Agent saved to {settings.MODEL_ARTIFACTS_DIR / 'rl_policy.pkl'}")
    print(f"Average reward over last 100 episodes: {np.mean(training_rewards[-100:]):.2f}")
    
    return agent

if __name__ == "__main__":
    train_rl_agent(500)