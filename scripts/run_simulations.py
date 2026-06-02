#!/usr/bin/env python3
"""
Run pricing simulations for all products
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.database.connection import SessionLocal
from backend.app.database import crud
from backend.app.services.revenue_service import RevenueService
import logging
from tabulate import tabulate

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def run_simulations():
    """Run simulations for all active products"""
    
    db = SessionLocal()
    revenue_service = RevenueService()
    
    try:
        products = crud.get_all_products(db)
        
        results = []
        for product in products:
            logger.info(f"Running simulation for {product.name}...")
            
            simulation = revenue_service.run_comprehensive_simulation(db, product.id)
            
            if simulation and "error" not in simulation:
                results.append({
                    "Product": product.name,
                    "Current Price": f"${product.current_price:.2f}",
                    "Optimal Price": f"${simulation.get('optimal_scenario', {}).get('price', product.current_price):.2f}",
                    "Expected Impact": f"{simulation.get('optimal_scenario', {}).get('revenue_change_pct', 0):+.1f}%",
                    "Recommendation": simulation.get('recommendation', 'N/A')[:50]
                })
        
        # Display results
        print("\n" + "=" * 100)
        print("SIMULATION RESULTS SUMMARY")
        print("=" * 100)
        print(tabulate(results, headers="keys", tablefmt="grid"))
        
        # Save results to file
        import json
        with open("simulation_results.json", "w") as f:
            json.dump(results, f, indent=2)
        logger.info("Results saved to simulation_results.json")
        
    except Exception as e:
        logger.error(f"Error running simulations: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    run_simulations()