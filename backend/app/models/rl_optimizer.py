import numpy as np
import random
from collections import deque
import json
from typing import Tuple, Dict, List
import joblib
from app.config import settings

class PricingRLAgent:
    def __init__(self, state_size=8, action_size=11, learning_rate=0.01, gamma=0.95, epsilon=1.0):
        self.state_size = state_size
        self.action_size = action_size  # Price change percentages: -50% to +50% in 10% steps
        self.learning_rate = learning_rate
        self.gamma = gamma  # Discount factor
        self.epsilon = epsilon  # Exploration rate
        self.epsilon_min = 0.01
        self.epsilon_decay = 0.995
        self.memory = deque(maxlen=2000)
        
        # Initialize Q-table (for tabular RL - works well for small state spaces)
        # In practice, use neural network for continuous states
        self.q_table = {}
        
        # Action space: price change percentages
        self.actions = [-0.50, -0.40, -0.30, -0.20, -0.10, 0, 0.10, 0.20, 0.30, 0.40, 0.50]
        
    def _discretize_state(self, state: Dict) -> str:
        """Convert continuous state to discrete state key for Q-table"""
        # State features: current_price, demand_level, inventory, competitor_avg,
        # seasonality, day_of_week, elasticity, revenue_target
        
        price_bucket = min(int(state.get('current_price', 100) / 50), 20)  # 0-20
        demand_bucket = min(int(state.get('demand_level', 100) / 50), 20)  # 0-20
        inventory_bucket = min(int(state.get('inventory', 1000) / 100), 10)  # 0-10
        competitor_bucket = min(int(state.get('competitor_avg', 100) / 50), 20)  # 0-20
        seasonality_bucket = min(int(state.get('seasonality', 1.0) * 10), 10)  # 0-10
        day_bucket = state.get('day_of_week', 0)  # 0-6
        elasticity_bucket = min(int(abs(state.get('elasticity', 1.0)) * 5), 10)  # 0-10
        
        return f"{price_bucket}|{demand_bucket}|{inventory_bucket}|{competitor_bucket}|{seasonality_bucket}|{day_bucket}|{elasticity_bucket}"
    
    def get_action(self, state: Dict, training=True) -> Tuple[float, int]:
        """Choose action using epsilon-greedy policy"""
        state_key = self._discretize_state(state)
        
        if training and random.random() <= self.epsilon:
            # Explore: random action
            action_idx = random.randrange(self.action_size)
        else:
            # Exploit: best action from Q-table
            if state_key not in self.q_table:
                self.q_table[state_key] = np.zeros(self.action_size)
            action_idx = np.argmax(self.q_table[state_key])
        
        price_change = self.actions[action_idx]
        return price_change, action_idx
    
    def remember(self, state: Dict, action_idx: int, reward: float, next_state: Dict, done: bool):
        """Store experience in memory"""
        state_key = self._discretize_state(state)
        next_state_key = self._discretize_state(next_state)
        
        self.memory.append({
            'state_key': state_key,
            'action_idx': action_idx,
            'reward': reward,
            'next_state_key': next_state_key,
            'done': done
        })
    
    def replay(self, batch_size=32):
        """Train on experiences from memory"""
        if len(self.memory) < batch_size:
            return
            
        minibatch = random.sample(self.memory, batch_size)
        
        for experience in minibatch:
            state_key = experience['state_key']
            action_idx = experience['action_idx']
            reward = experience['reward']
            next_state_key = experience['next_state_key']
            done = experience['done']
            
            # Initialize Q-values if not exist
            if state_key not in self.q_table:
                self.q_table[state_key] = np.zeros(self.action_size)
            
            # Get current Q-value
            current_q = self.q_table[state_key][action_idx]
            
            # Calculate target Q-value
            if done:
                target = reward
            else:
                if next_state_key not in self.q_table:
                    self.q_table[next_state_key] = np.zeros(self.action_size)
                target = reward + self.gamma * np.max(self.q_table[next_state_key])
            
            # Update Q-value
            self.q_table[state_key][action_idx] += self.learning_rate * (target - current_q)
        
        # Decay epsilon
        if self.epsilon > self.epsilon_min:
            self.epsilon *= self.epsilon_decay
    
    def calculate_reward(self, new_price: float, old_price: float, 
                         demand: float, revenue: float, 
                         inventory: int, constraints: Dict) -> float:
        """Calculate reward for price change action"""
        reward = 0
        
        # Revenue component (primary)
        revenue_reward = revenue / 1000  # Normalize
        reward += revenue_reward
        
        # Price change penalty (avoid drastic changes)
        price_change_pct = abs(new_price - old_price) / old_price
        if price_change_pct > 0.3:
            reward -= 0.5  # Penalty for >30% change
        
        # Inventory pressure reward
        if inventory < 100:
            # Low inventory - reward for higher prices
            if new_price > old_price:
                reward += 0.3
        elif inventory > 500:
            # High inventory - reward for lower prices
            if new_price < old_price:
                reward += 0.3
        
        # Constraint violations penalty
        if constraints:
            if constraints.get('min_price') and new_price < constraints['min_price']:
                reward -= 1.0
            if constraints.get('max_price') and new_price > constraints['max_price']:
                reward -= 1.0
        
        return reward
    
    def get_optimal_price(self, current_state: Dict, current_price: float) -> Dict:
        """Get optimal price recommendation"""
        price_change, action_idx = self.get_action(current_state, training=False)
        optimal_price = current_price * (1 + price_change)
        
        # Ensure price is reasonable
        optimal_price = max(optimal_price, current_price * 0.5)  # Not below 50%
        optimal_price = min(optimal_price, current_price * 2.0)  # Not above 200%
        
        # Get Q-value for confidence
        state_key = self._discretize_state(current_state)
        if state_key in self.q_table:
            confidence = self.q_table[state_key][action_idx] / 10  # Normalize
            confidence = max(0, min(1, confidence))  # Clip to [0,1]
        else:
            confidence = 0.5
        
        return {
            "optimal_price": optimal_price,
            "price_change_percent": price_change * 100,
            "action_taken": f"{price_change*100:+.0f}%",
            "confidence_score": confidence,
            "exploration_rate": self.epsilon
        }
    
    def save_model(self, path: str = None):
        """Save Q-table to disk"""
        if path is None:
            path = settings.MODEL_ARTIFACTS_DIR / "rl_policy.pkl"
        joblib.dump({
            "q_table": self.q_table,
            "epsilon": self.epsilon,
            "actions": self.actions
        }, path)
    
    def load_model(self, path: str = None):
        """Load Q-table from disk"""
        if path is None:
            path = settings.MODEL_ARTIFACTS_DIR / "rl_policy.pkl"
        try:
            data = joblib.load(path)
            self.q_table = data["q_table"]
            self.epsilon = data["epsilon"]
            self.actions = data["actions"]
            return True
        except:
            return False