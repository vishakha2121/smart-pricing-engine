-- Smart Pricing Engine Database Initialization
-- PostgreSQL 14+ compatible

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Set timezone
SET TIMEZONE = 'UTC';

-- Create schemas
CREATE SCHEMA IF NOT EXISTS pricing;
CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS staging;

-- Set search path
SET search_path TO pricing, analytics, public;

-- Create custom types
CREATE TYPE price_strategy AS ENUM ('dynamic', 'competitive', 'premium', 'discount', 'penetration');
CREATE TYPE simulation_status AS ENUM ('pending', 'running', 'completed', 'failed');
CREATE TYPE alert_severity AS ENUM ('low', 'medium', 'high', 'critical');

-- Grant permissions (adjust as needed)
-- GRANT ALL PRIVILEGES ON SCHEMA pricing TO app_user;
-- GRANT ALL PRIVILEGES ON SCHEMA analytics TO app_user;

COMMENT ON DATABASE pricing_db IS 'Smart Pricing Engine - Revenue Optimization Database';