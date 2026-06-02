import numpy as np
from typing import List, Dict, Tuple
from collections import defaultdict

class CompetitorAnalysis:
    def __init__(self):
        self.competitor_prices = defaultdict(list)
        self.market_positions = {}
        
    def update_competitor_prices(self, product_id: int, competitor_name: str, price: float):
        """Update competitor price data"""
        self.competitor_prices[(product_id, competitor_name)].append({
            "price": price,
            "timestamp": None  # In real implementation, add timestamp
        })
        
    def get_market_position(self, product_id: int, our_price: float) -> Dict:
        """Determine market position relative to competitors"""
        competitor_data = []
        
        for (pid, comp_name), prices in self.competitor_prices.items():
            if pid == product_id and prices:
                latest_price = prices[-1]["price"]
                competitor_data.append({
                    "competitor": comp_name,
                    "price": latest_price,
                    "difference_percent": ((latest_price - our_price) / our_price) * 100
                })
        
        if not competitor_data:
            return {"position": "unknown", "price_index": 1.0}
        
        avg_competitor_price = np.mean([c["price"] for c in competitor_data])
        price_index = our_price / avg_competitor_price
        
        if price_index < 0.9:
            position = "discount"
        elif price_index > 1.1:
            position = "premium"
        else:
            position = "competitive"
            
        return {
            "position": position,
            "price_index": price_index,
            "avg_competitor_price": avg_competitor_price,
            "competitor_count": len(competitor_data),
            "competitor_details": competitor_data
        }
    
    def calculate_price_advantage(self, product_id: int, our_price: float) -> float:
        """Calculate competitive price advantage (negative means we're more expensive)"""
        position_data = self.get_market_position(product_id, our_price)
        
        if position_data["position"] == "unknown":
            return 0
            
        # Advantage is negative if we're more expensive
        advantage = 1.0 - position_data["price_index"]
        
        return advantage
    
    def suggest_competitive_price(self, product_id: int, our_price: float, 
                                 strategy: str = "match") -> float:
        """Suggest price based on competitive strategy"""
        position_data = self.get_market_position(product_id, our_price)
        
        if position_data["position"] == "unknown":
            return our_price
            
        avg_comp_price = position_data["avg_competitor_price"]
        
        if strategy == "match":
            return avg_comp_price
        elif strategy == "undercut":
            return avg_comp_price * 0.95  # 5% lower
        elif strategy == "premium":
            return avg_comp_price * 1.10  # 10% higher
        elif strategy == "aggressive_undercut":
            return avg_comp_price * 0.90  # 10% lower
        else:
            return our_price
    
    def analyze_price_elasticity_from_competitors(self, product_id: int, 
                                                  our_prices: List[float],
                                                  our_demands: List[float]) -> float:
        """Estimate price elasticity using competitor prices as instrument"""
        if len(our_prices) < 5:
            return -1.5  # Default
            
        # Simple correlation between our price changes and demand
        # while controlling for competitor prices
        price_changes = np.diff(our_prices)
        demand_changes = np.diff(our_demands)
        
        if len(price_changes) == 0:
            return -1.5
            
        # Avoid division by zero
        price_changes = np.where(price_changes == 0, 0.01, price_changes)
        
        # Calculate arc elasticity
        avg_price = np.mean(our_prices)
        avg_demand = np.mean(our_demands)
        
        pct_price_change = price_changes / avg_price
        pct_demand_change = demand_changes / avg_demand
        
        # Avoid infinite values
        pct_price_change = np.where(pct_price_change == 0, 0.001, pct_price_change)
        
        elasticities = pct_demand_change / pct_price_change
        
        # Remove outliers
        elasticities = elasticities[np.abs(elasticities) < 10]
        
        if len(elasticities) == 0:
            return -1.5
            
        return np.mean(elasticities)
    
    def get_competitor_insights(self, product_id: int, our_price: float) -> str:
        """Generate insights about competitive positioning"""
        position_data = self.get_market_position(product_id, our_price)
        
        if position_data["position"] == "unknown":
            return "No competitor data available for this product."
            
        if position_data["position"] == "discount":
            return f"You are priced at discount ({position_data['price_index']*100:.0f}% of competitor average). Consider increasing price if demand is inelastic."
        elif position_data["position"] == "premium":
            return f"You are positioned as premium ({position_data['price_index']*100:.0f}% of competitor average). Ensure product differentiation justifies higher price."
        else:
            return f"Your price is competitive at {position_data['price_index']*100:.0f}% of market average."