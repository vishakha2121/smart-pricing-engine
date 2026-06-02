import numpy as np
from typing import Dict, List, Tuple
from datetime import datetime, timedelta

class RevenueSimulator:
    def __init__(self, elasticity_model=None, demand_model=None, rl_agent=None):
        self.elasticity_model = elasticity_model
        self.demand_model = demand_model
        self.rl_agent = rl_agent
        
    def simulate_price_change(self, current_price: float, new_price: float,
                             base_demand: float, elasticity: float = -1.5,
                             days: int = 30) -> Dict:
        """Simulate revenue impact of price change"""
        
        # Calculate price change percentage
        price_change_pct = (new_price - current_price) / current_price
        
        # Predict demand change using elasticity
        if self.elasticity_model and self.elasticity_model.elasticity:
            elasticity = self.elasticity_model.elasticity
            
        # Demand = Base * (Price_Ratio)^Elasticity
        price_ratio = new_price / current_price
        predicted_demand = base_demand * (price_ratio ** elasticity)
        
        # Calculate revenues
        current_revenue = current_price * base_demand * days
        predicted_revenue = new_price * predicted_demand * days
        
        # Revenue impact
        revenue_impact = predicted_revenue - current_revenue
        revenue_impact_pct = (revenue_impact / current_revenue) * 100
        
        # Calculate confidence interval (simple approach)
        std_error = abs(elasticity * price_change_pct * 0.1)  # 10% of effect
        ci_lower = predicted_revenue * (1 - std_error)
        ci_upper = predicted_revenue * (1 + std_error)
        
        # Generate recommendation
        if revenue_impact > 0:
            if price_change_pct > 0:
                recommendation = "INCREASE_PRICE"
            else:
                recommendation = "DECREASE_PRICE"
        else:
            if price_change_pct > 0:
                recommendation = "REVERT_PRICE_DECREASE"
            else:
                recommendation = "REVERT_PRICE_INCREASE"
        
        return {
            "current_price": current_price,
            "new_price": new_price,
            "price_change_pct": price_change_pct * 100,
            "current_demand": base_demand,
            "predicted_demand": predicted_demand,
            "demand_change_pct": ((predicted_demand - base_demand) / base_demand) * 100,
            "current_revenue_daily": current_price * base_demand,
            "predicted_revenue_daily": new_price * predicted_demand,
            "current_revenue_total": current_revenue,
            "predicted_revenue_total": predicted_revenue,
            "revenue_impact": revenue_impact,
            "revenue_impact_pct": revenue_impact_pct,
            "confidence_interval": (ci_lower, ci_upper),
            "recommendation": recommendation,
            "elasticity_used": elasticity
        }
    
    def run_what_if_analysis(self, current_price: float, base_demand: float,
                            price_range: Tuple[float, float] = None,
                            num_points: int = 20) -> Dict:
        """Run what-if analysis across price range"""
        if price_range is None:
            price_range = (current_price * 0.5, current_price * 1.5)
        
        prices = np.linspace(price_range[0], price_range[1], num_points)
        
        results = []
        for price in prices:
            sim_result = self.simulate_price_change(
                current_price, price, base_demand, days=1
            )
            results.append(sim_result)
        
        # Find optimal price
        best_result = max(results, key=lambda x: x["predicted_revenue_total"])
        
        return {
            "price_points": prices.tolist(),
            "demands": [r["predicted_demand"] for r in results],
            "revenues": [r["predicted_revenue_total"] for r in results],
            "optimal_price": best_result["new_price"],
            "optimal_revenue": best_result["predicted_revenue_total"],
            "current_revenue": results[np.argmin(np.abs(prices - current_price))]["current_revenue_total"]
        }
    
    def monte_carlo_simulation(self, current_price: float, new_price: float,
                              base_demand: float, elasticity: float = -1.5,
                              iterations: int = 1000) -> Dict:
        """Run Monte Carlo simulation for revenue uncertainty"""
        revenues = []
        
        # Define distributions for uncertainty
        demand_noise = np.random.normal(1.0, 0.1, iterations)  # 10% demand uncertainty
        elasticity_noise = np.random.normal(elasticity, abs(elasticity * 0.2), iterations)  # 20% elasticity uncertainty
        
        for i in range(iterations):
            # Apply noise
            noisy_elasticity = elasticity_noise[i]
            noisy_demand = base_demand * demand_noise[i]
            
            # Calculate revenue
            price_ratio = new_price / current_price
            predicted_demand = noisy_demand * (price_ratio ** noisy_elasticity)
            revenue = new_price * predicted_demand
            
            revenues.append(revenue)
        
        revenues = np.array(revenues)
        
        return {
            "mean_revenue": np.mean(revenues),
            "median_revenue": np.median(revenues),
            "std_revenue": np.std(revenues),
            "p5_revenue": np.percentile(revenues, 5),
            "p95_revenue": np.percentile(revenues, 95),
            "probability_profit": np.sum(revenues > current_price * base_demand) / iterations,
            "distribution": {
                "mean": np.mean(revenues),
                "std": np.std(revenues),
                "min": np.min(revenues),
                "max": np.max(revenues)
            }
        }
    
    def compare_scenarios(self, current_price: float, base_demand: float,
                         scenarios: List[Dict]) -> List[Dict]:
        """Compare multiple pricing scenarios"""
        results = []
        
        for scenario in scenarios:
            sim_result = self.simulate_price_change(
                current_price,
                scenario["price"],
                base_demand,
                scenario.get("elasticity", -1.5),
                scenario.get("days", 30)
            )
            
            results.append({
                "scenario_name": scenario.get("name", f"Price ${scenario['price']}"),
                "price": scenario["price"],
                "revenue": sim_result["predicted_revenue_total"],
                "revenue_change_pct": sim_result["revenue_impact_pct"],
                "demand": sim_result["predicted_demand"],
                "demand_change_pct": sim_result["demand_change_pct"],
                "recommendation": sim_result["recommendation"]
            })
        
        return sorted(results, key=lambda x: x["revenue"], reverse=True)
    
    def calculate_break_even(self, current_price: float, new_price: float,
                            current_demand: float, marginal_cost: float) -> Dict:
        """Calculate break-even demand for price change"""
        
        current_profit = current_demand * (current_price - marginal_cost)
        
        # Required demand at new price to match current profit
        required_demand = current_profit / (new_price - marginal_cost)
        
        # Required demand change
        demand_change_needed = required_demand - current_demand
        demand_change_pct_needed = (demand_change_needed / current_demand) * 100
        
        # Is it feasible?
        is_feasible = required_demand > 0 and required_demand < current_demand * 2
        
        return {
            "current_profit": current_profit,
            "required_demand_at_new_price": required_demand,
            "demand_change_needed_pct": demand_change_pct_needed,
            "is_feasible": is_feasible,
            "break_even_elasticity": -np.log(required_demand / current_demand) / np.log(new_price / current_price) if new_price != current_price else None
        }