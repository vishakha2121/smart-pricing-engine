from app.models.revenue_simulator import RevenueSimulator
from app.models.price_elasticity import PriceElasticityModel
from app.database import crud
from sqlalchemy.orm import Session
import numpy as np

class RevenueService:
    def __init__(self):
        self.simulator = RevenueSimulator()
        self.elasticity_model = PriceElasticityModel()
        self.elasticity_model.load_model()
        
    def simulate_price_revenue(self, db: Session, product_id: int, new_price: float) -> dict:
        """Simulate revenue impact of price change"""
        
        product = crud.get_product(db, product_id)
        if not product:
            return {"error": "Product not found"}
        
        # Get current demand
        demand_history = crud.get_demand_history(db, product_id, days=30)
        current_demand = np.mean([d.quantity_sold for d in demand_history]) if demand_history else product.demand_level
        
        # Get elasticity
        elasticity = product.elasticity_score
        if elasticity == 0:
            elasticity = -1.5  # Default
            
        # Run simulation
        simulation_result = self.simulator.simulate_price_change(
            product.current_price,
            new_price,
            current_demand,
            elasticity,
            days=30
        )
        
        # Add product info
        simulation_result["product_id"] = product_id
        simulation_result["product_name"] = product.name
        simulation_result["inventory"] = product.inventory_count
        
        # Save simulation to database
        crud.save_simulation(db, {
            "product_id": product_id,
            "simulated_price": new_price,
            "predicted_demand": simulation_result["predicted_demand_total"] / 30,
            "predicted_revenue": simulation_result["predicted_revenue_total"],
            "confidence_interval_lower": simulation_result["confidence_interval"][0],
            "confidence_interval_upper": simulation_result["confidence_interval"][1],
            "rl_action_taken": simulation_result["recommendation"],
            "reward_value": simulation_result["revenue_impact"]
        })
        
        return simulation_result
    
    def run_comprehensive_simulation(self, db: Session, product_id: int) -> dict:
        """Run comprehensive revenue simulation with multiple scenarios"""
        
        product = crud.get_product(db, product_id)
        if not product:
            return {"error": "Product not found"}
        
        # Get current demand
        demand_history = crud.get_demand_history(db, product_id, days=30)
        current_demand = np.mean([d.quantity_sold for d in demand_history]) if demand_history else product.demand_level
        
        # Scenarios to test
        scenarios = [
            {"name": "10% Price Decrease", "price": product.current_price * 0.9, "elasticity": product.elasticity_score},
            {"name": "5% Price Decrease", "price": product.current_price * 0.95, "elasticity": product.elasticity_score},
            {"name": "Current Price", "price": product.current_price, "elasticity": product.elasticity_score},
            {"name": "5% Price Increase", "price": product.current_price * 1.05, "elasticity": product.elasticity_score},
            {"name": "10% Price Increase", "price": product.current_price * 1.10, "elasticity": product.elasticity_score},
            {"name": "15% Price Increase", "price": product.current_price * 1.15, "elasticity": product.elasticity_score},
            {"name": "20% Price Increase", "price": product.current_price * 1.20, "elasticity": product.elasticity_score},
        ]
        
        # Compare scenarios
        comparisons = self.simulator.compare_scenarios(
            product.current_price,
            current_demand,
            scenarios
        )
        
        # Run what-if analysis
        what_if = self.simulator.run_what_if_analysis(
            product.current_price,
            current_demand,
            (product.current_price * 0.5, product.current_price * 1.5),
            20
        )
        
        # Run Monte Carlo for recommended scenario
        best_scenario = comparisons[0]
        monte_carlo = self.simulator.monte_carlo_simulation(
            product.current_price,
            best_scenario["price"],
            current_demand,
            product.elasticity_score
        )
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "current_price": product.current_price,
            "current_daily_demand": current_demand,
            "scenario_comparison": comparisons,
            "what_if_analysis": what_if,
            "monte_carlo_analysis": monte_carlo,
            "optimal_scenario": best_scenario,
            "recommendation": self._get_recommendation(best_scenario, monte_carlo)
        }
    
    def _get_recommendation(self, best_scenario: dict, monte_carlo: dict) -> str:
        """Generate recommendation based on simulation results"""
        
        revenue_increase = best_scenario.get("revenue_change_pct", 0)
        prob_profit = monte_carlo.get("probability_profit", 0.5)
        
        if revenue_increase > 10 and prob_profit > 0.7:
            return "STRONG_BUY - High confidence in revenue increase with low risk"
        elif revenue_increase > 5 and prob_profit > 0.6:
            return "BUY - Positive revenue impact with moderate confidence"
        elif revenue_increase > 0 and prob_profit > 0.5:
            return "CONSIDER - Slight positive impact, monitor closely"
        elif revenue_increase < -5:
            return "AVOID - Likely to decrease revenue"
        else:
            return "NEUTRAL - Further analysis recommended"