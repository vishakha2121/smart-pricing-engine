import google.generativeai as genai
from app.config import settings
import json

class GeminiService:
    def __init__(self):
        if settings.GEMINI_API_KEY:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            self.model = genai.GenerativeModel('gemini-pro')
            self.enabled = True
        else:
            self.enabled = False
            print("⚠️ Gemini API key not found. AI insights disabled.")
    
    def get_pricing_insights(self, product_data: dict, market_data: dict, simulation_results: dict) -> str:
        """Get AI-powered pricing insights using Gemini"""
        
        if not self.enabled:
            return self._fallback_insights(product_data, market_data)
        
        prompt = f"""
        As a pricing strategy expert, analyze this product's pricing situation and provide actionable insights:
        
        PRODUCT DATA:
        - Name: {product_data.get('name', 'Unknown')}
        - Category: {product_data.get('category', 'Unknown')}
        - Current Price: ${product_data.get('current_price', 0)}
        - Price Elasticity: {product_data.get('elasticity', 0)} (negative means demand decreases as price increases)
        - Inventory: {product_data.get('inventory', 0)} units
        
        MARKET DATA:
        - Market Position: {market_data.get('position', 'Unknown')}
        - Average Competitor Price: ${market_data.get('avg_competitor_price', 0)}
        - Price Index: {market_data.get('price_index', 1.0)} (1.0 = at market average)
        
        SIMULATION RESULTS:
        - Optimal Recommended Price: ${simulation_results.get('optimal_price', 0)}
        - Expected Revenue Impact: {simulation_results.get('revenue_impact_pct', 0)}%
        - Confidence Level: {simulation_results.get('confidence_score', 0.5) * 100:.0f}%
        
        Please provide:
        1. A clear recommendation (increase/decrease/maintain price)
        2. The optimal price point with reasoning
        3. Risk assessment
        4. Actionable next steps
        
        Keep response concise (max 150 words) and business-focused.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            print(f"Gemini API error: {e}")
            return self._fallback_insights(product_data, market_data)
    
    def get_demand_explanation(self, forecast_data: dict, product_name: str) -> str:
        """Get AI explanation of demand forecast"""
        
        if not self.enabled:
            return "Demand forecast based on historical patterns and seasonality."
        
        prompt = f"""
        Explain this demand forecast for {product_name} in simple business terms:
        
        FORECAST DATA:
        - Total forecasted demand: {forecast_data.get('total_forecasted_demand', 0)} units
        - Average daily demand: {forecast_data.get('average_daily_demand', 0)} units
        - Seasonality detected: {forecast_data.get('seasonality_detected', False)}
        - Model accuracy: {forecast_data.get('model_accuracy', 0) * 100:.0f}%
        
        Provide a 2-3 sentence explanation focusing on key insights and actionable recommendations.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except:
            return f"Forecast shows {'seasonal' if forecast_data.get('seasonality_detected') else 'stable'} demand patterns for {product_name}."
    
    def get_competitive_strategy(self, product_name: str, position: str, price_index: float) -> str:
        """Get AI-powered competitive strategy recommendation"""
        
        if not self.enabled:
            if position == "premium":
                return "Emphasize product differentiation and value-added features to justify premium pricing."
            elif position == "discount":
                return "Focus on volume and market share. Consider bundle deals to increase average order value."
            else:
                return "Maintain competitive pricing while building brand loyalty through customer experience."
        
        prompt = f"""
        Recommend a competitive pricing strategy for {product_name} with:
        - Market Position: {position} (premium/discount/competitive)
        - Price Index: {price_index} (1.0 = average market price)
        
        Provide one specific, actionable strategy recommendation (2-3 sentences).
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except:
            return self._fallback_competitive_strategy(position)
    
    def _fallback_insights(self, product_data: dict, market_data: dict) -> str:
        """Fallback insights when Gemini is not available"""
        
        elasticity = product_data.get('elasticity', -1.0)
        
        if elasticity < -1:
            return f"📊 Price Elasticity Analysis: Your product is price-elastic (elasticity={elasticity:.2f}). Small price changes significantly impact demand. Consider competitive pricing or volume discounts to maximize revenue."
        elif elasticity > -0.5:
            return f"📊 Price Elasticity Analysis: Your product is price-inelastic (elasticity={elasticity:.2f}). Price increases have minimal impact on demand. Consider premium pricing strategy."
        else:
            return f"📊 Price Elasticity Analysis: Your product has unitary elasticity. Price optimization should focus on cost efficiency rather than volume."
    
    def _fallback_competitive_strategy(self, position: str) -> str:
        """Fallback competitive strategy when Gemini is not available"""
        
        strategies = {
            "premium": "⭐ Premium Strategy: Differentiate through quality, customer service, and unique features. Consider bundling premium services to justify higher prices.",
            "discount": "💰 Value Strategy: Leverage lower prices to gain market share. Focus on volume and repeat purchases through loyalty programs.",
            "competitive": "⚖️ Competitive Strategy: Match market prices while adding value through better customer experience or faster delivery."
        }
        
        return strategies.get(position, "📈 Maintain competitive pricing while monitoring market trends.")