#!/usr/bin/env python3
"""
Database Initialization Script
Run this to create and populate the database
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.database.connection import engine, Base
from backend.app.database.seed_data import seed_database
from backend.app.database.connection import SessionLocal
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_database():
    """Initialize database with tables and seed data"""
    
    logger.info("Creating database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    logger.info("Tables created successfully")
    
    logger.info("Seeding database with sample data...")
    db = SessionLocal()
    try:
        seed_database(db)
        logger.info("Sample data seeded successfully")
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()
    
    logger.info("Database initialization complete!")

if __name__ == "__main__":
    init_database()