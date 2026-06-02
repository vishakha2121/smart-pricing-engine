-- Migration 001: Create products table
-- Version: 1.0
-- Date: 2024-01-01

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    base_price DECIMAL(12,2) NOT NULL CHECK (base_price > 0),
    current_price DECIMAL(12,2) NOT NULL CHECK (current_price > 0),
    marginal_cost DECIMAL(12,2) DEFAULT 0,
    elasticity_score DECIMAL(5,3) DEFAULT -1.5,
    demand_level DECIMAL(10,2) DEFAULT 100,
    inventory_count INTEGER DEFAULT 0,
    min_price DECIMAL(12,2),
    max_price DECIMAL(12,2),
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_current_price ON products(current_price);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at 
    BEFORE UPDATE ON products 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE products IS 'Product catalog with pricing information';
COMMENT ON COLUMN products.elasticity_score IS 'Price elasticity of demand (negative values indicate inverse relationship)';