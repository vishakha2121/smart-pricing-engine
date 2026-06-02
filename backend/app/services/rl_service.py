from app.models.rl_optimizer import PricingRLAgent
from app.models.price_elasticity import PriceElasticityModel
from app.database import crud
from sqlalchemy.orm import Session
from datetime import datetime
import numpy as np

class RLService:
    def __init__(self):
        self.agent = PricingRLAgent()
        self.agent.load_model()
        self.elasticity_model = PriceElasticityModel()
        self.elasticity_model.load_model()
        
    def get_optimal_price_rl(self, db: Session, product_id: int) -> dict:
        """Use RL to find optimal price"""
        
        product = crud.get_product(db, product_id)
        if not product:
            return {"error": "Product not found"}
        
        # Get current state
        state = self._get_current_state(db, product_id, product)
        
        # Get optimal price from RL agent
        result = self.agent.get_optimal_price(state, product.current_price)
        
        # Save RL action to database
        crud.save_rl_action(
            db, 
            state, 
            result["action_taken"], 
            result["confidence_score"], 
            {"next_price": result["optimal_price"]}, 
            episode=1, 
            step=1
        )
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "current_price": product.current_price,
            "recommended_price": round(result["optimal_price"], 2),
            "recommended_change": result["price_change_percent"],
            "action": result["action_taken"],
            "confidence_score": result["confidence_score"],
            "exploration_rate": result["exploration_rate"],
            "reasoning": self._generate_reasoning(state, result)
        }
    
    def _get_current_state(self, db: Session, product_id: int, product) -> dict:
        """Get current environment state for RL agent"""
        
        # Get competitor data
        competitor_prices = crud.get_competitor_prices(db, product_id)
        avg_competitor_price = np.mean([c.price for c in competitor_prices]) if competitor_prices else product.current_price
        
        # Get recent demand
        demand_history = crud.get_demand_history(db, product_id, days=7)
        avg_demand = np.mean([d.quantity_sold for d in demand_history]) if demand_history else product.demand_level
        
        # Get seasonality
        current_month = datetime.now().month
        is_holiday_season = current_month in [11, 12]  # Nov-Dec holiday
        
        state = {
            "current_price": product.current_price,
            "demand_level": avg_demand,
            "inventory": product.inventory_count,
            "competitor_avg": avg_competitor_price,
            "seasonality": 1.5 if is_holiday_season else 1.0,
            "day_of_week": datetime.now().weekday(),
            "elasticity": product.elasticity_score,
            "revenue_target": None
        }
        
        return state
    
    def _generate_reasoning(self, state: dict, rl_result: dict) -> str:
        """Generate human-readable reasoning for price recommendation"""
        
        reasoning_parts = []
        
        # Price change reasoning
        if rl_result["price_change_percent"] > 0:
            reasoning_parts.append(f"RL agent recommends a {rl_result['price_change_percent']:.1f}% price increase")
        elif rl_result["price_change_percent"] < 0:
            reasoning_parts.append(f"RL agent recommends a {abs(rl_result['price_change_percent']):.1f}% price decrease")
        else:
            reasoning_parts.append("RL agent recommends maintaining current price")
        
        # Inventory reasoning
        if state["inventory"] < 100:
            reasoning_parts.append("Low inventory detected - higher prices recommended")
        elif state["inventory"] > 500:
            reasoning_parts.append("High inventory detected - lower prices recommended to clear stock")
        
        # Seasonality reasoning
        if state["seasonality"] > 1:
            reasoning_parts.append("Peak season detected - opportunity for higher prices")
        
        # Elasticity reasoning
        if state["elasticity"] < -1:
            reasoning_parts.append("Product is price elastic - small price changes significantly impact demand")
        elif state["elasticity"] > -0.5:
            reasoning_parts.append("Product is price inelastic - prices can be increased with minimal demand loss")
        
        return " | ".join(reasoning_parts)
    
    def train_rl_agent(self, db: Session, product_id: int, episodes: int = 100):
        """Train RL agent on historical data"""
        
        product = crud.get_product(db, product_id)
        if not product:
            return {"error": "Product not found"}
        
        # Get historical data for training
        demand_history = crud.get_demand_history(db, product_id, days=90)
        
        if len(demand_history) < 30:
            return {"error": "Need at least 30 days of data for training"}
        
        training_rewards = []
        
        for episode in range(episodes):
            total_reward = 0
            state = self._get_current_state(db, product_id, product)
            
            # Simulate training episode
            for step, hist_record in enumerate(demand_history[:50]):  # Use first 50 records
                # Get action
                price_change, action_idx = self.agent.get_action(state, training=True)
                new_price = state["current_price"] * (1 + price_change)
                
                # Calculate reward based on historical outcome
                revenue = hist_record.revenue
                reward = self.agent.calculate_reward(
                    new_price, state["current_price"],
                    hist_record.quantity_sold, revenue,
                    state["inventory"], {}
                )
                
                # Next state (simplified)
                next_state = state.copy()
                next_state["current_price"] = new_price
                next_state["demand_level"] = hist_record.quantity_sold
                
                # Store experience
                self.agent.remember(state, action_idx, reward, next_state, step == len(demand_history)-1)
                
                # Train
                self.agent.replay()
                
                total_reward += reward
                state = next_state
            
            training_rewards.append(total_reward)
            
            # Log progress
            if episode % 20 == 0:
                print(f"Episode {episode}, Total Reward: {total_reward:.2f}, Epsilon: {self.agent.epsilon:.3f}")
        
        # Save trained model
        self.agent.save_model()
        
        return {
            "product_id": product_id,
            "episodes_trained": episodes,
            "final_reward": training_rewards[-1] if training_rewards else 0,
            "average_reward": np.mean(training_rewards) if training_rewards else 0,
            "final_exploration_rate": self.agent.epsilon,
            "status": "Training completed successfully"
        }