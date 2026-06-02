from app.models.competitor_analysis import CompetitorAnalysis
from app.database import crud
from sqlalchemy.orm import Session
import random

class CompetitorService:
    def __init__(self):
        self.analyzer = CompetitorAnalysis()
        
    def analyze_competitors(self, db: Session, product_id: int) -> dict:
        """Analyze competitive landscape for a product"""
        
        # Get competitor data from database
        competitor_prices = crud.get_competitor_prices(db, product_id)
        
        # Update analyzer with real data
        for comp in competitor_prices:
            self.analyzer.update_competitor_prices(
                product_id, comp.competitor_name, comp.price
            )
        
        product = crud.get_product(db, product_id)
        
        if not product:
            return {"error": "Product not found"}
        
        # Get market position
        position_data = self.analyzer.get_market_position(product_id, product.current_price)
        
        # Get insights
        insights = self.analyzer.get_competitor_insights(product_id, product.current_price)
        
        # Suggest pricing strategies
        strategies = {
            "match_price": self.analyzer.suggest_competitive_price(product_id, product.current_price, "match"),
            "undercut_5pct": self.analyzer.suggest_competitive_price(product_id, product.current_price, "undercut"),
            "premium_10pct": self.analyzer.suggest_competitive_price(product_id, product.current_price, "premium"),
            "aggressive_undercut": self.analyzer.suggest_competitive_price(product_id, product.current_price, "aggressive_undercut")
        }
        
        # Mock competitor data for demo (if real data insufficient)
        if len(competitor_prices) < 3:
            mock_competitors = self._generate_mock_competitors(product.current_price)
            for comp in mock_competitors:
                self.analyzer.update_competitor_prices(product_id, comp["name"], comp["price"])
            position_data = self.analyzer.get_market_position(product_id, product.current_price)
        
        return {
            "product_id": product_id,
            "product_name": product.name,
            "current_price": product.current_price,
            "market_position": position_data["position"],
            "price_index": round(position_data.get("price_index", 1.0), 2),
            "avg_competitor_price": round(position_data.get("avg_competitor_price", product.current_price), 2),
            "competitors_analyzed": len(competitor_prices) if competitor_prices else 3,
            "competitor_details": position_data.get("competitor_details", []),
            "insights": insights,
            "recommended_strategies": strategies,
            "competitive_advantage": self.analyzer.calculate_price_advantage(product_id, product.current_price)
        }
    
    def _generate_mock_competitors(self, our_price: float) -> list:
        """Generate mock competitor data for demonstration"""
        competitors = ["Travelocity", "Expedia", "Booking.com", "Amazon", "Walmart"]
        mock_data = []
        
        for comp in random.sample(competitors, 3):
            # Competitor price within ±15%
            price_variation = random.uniform(-0.15, 0.15)
            comp_price = our_price * (1 + price_variation)
            mock_data.append({
                "name": comp,
                "price": round(comp_price, 2)
            })
        
        return mock_data
    
    def get_price_war_alert(self, db: Session, product_id: int) -> dict:
        """Check if there's a price war in the market"""
        competitor_data = crud.get_competitor_prices(db, product_id)
        
        if len(competitor_data) < 10:
            return {"alert": False, "message": "Insufficient data for price war detection"}
        
        # Check for rapid price drops
        recent_prices = [comp.price for comp in competitor_data[:10]]
        if len(recent_prices) > 5:
            price_changes = [recent_prices[i] - recent_prices[i+1] for i in range(len(recent_prices)-1)]
            if any(change < -10 for change in price_changes):  # Price drop of >10
                return {
                    "alert": True,
                    "severity": "HIGH" if min(price_changes) < -20 else "MEDIUM",
                    "message": "Multiple competitors have dropped prices significantly in the last period",
                    "recommendation": "Consider maintaining value proposition rather than engaging in price war"
                }
        
        return {"alert": False, "message": "No price war indicators detected"}