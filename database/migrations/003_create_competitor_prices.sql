-- Migration 003: Create competitor_prices table
-- Version: 1.0

CREATE TABLE IF NOT EXISTS competitor_prices (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    competitor_name VARCHAR(255) NOT NULL,
    competitor_website VARCHAR(500),
    price DECIMAL(12,2) NOT NULL,
    original_price DECIMAL(12,2),
    discount_percentage DECIMAL(5,2),
    shipping_cost DECIMAL(10,2),
    availability VARCHAR(50),
    market_share DECIMAL(5,2),
    price_position VARCHAR(50) CHECK (price_position IN ('higher', 'lower', 'equal')),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    scraped_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
);

-- Create indexes
CREATE INDEX idx_competitor_prices_product_id ON competitor_prices(product_id);
CREATE INDEX idx_competitor_prices_timestamp ON competitor_prices(timestamp);
CREATE INDEX idx_competitor_prices_competitor ON competitor_prices(competitor_name);
CREATE INDEX idx_competitor_prices_product_competitor ON competitor_prices(product_id, competitor_name, timestamp);

-- Create materialized view for latest competitor prices
CREATE MATERIALIZED VIEW latest_competitor_prices AS
SELECT DISTINCT ON (product_id, competitor_name)
    product_id,
    competitor_name,
    price,
    timestamp
FROM competitor_prices
ORDER BY product_id, competitor_name, timestamp DESC;

REFRESH MATERIALIZED VIEW CONCURRENTLY latest_competitor_prices;

COMMENT ON TABLE competitor_prices IS 'Real-time and historical competitor pricing data';