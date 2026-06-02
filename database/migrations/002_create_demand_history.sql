-- Migration 002: Create demand_history table
-- Version: 1.0

CREATE TABLE IF NOT EXISTS demand_history (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    quantity_sold INTEGER NOT NULL CHECK (quantity_sold >= 0),
    price_at_time DECIMAL(12,2) NOT NULL,
    revenue DECIMAL(15,2) GENERATED ALWAYS AS (quantity_sold * price_at_time) STORED,
    seasonality_factor DECIMAL(5,2) DEFAULT 1.0,
    promotion_flag BOOLEAN DEFAULT FALSE,
    competitor_avg_price DECIMAL(12,2),
    weather_temp DECIMAL(5,2),
    is_holiday BOOLEAN DEFAULT FALSE,
    day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, date)
);

-- Create indexes
CREATE INDEX idx_demand_history_product_id ON demand_history(product_id);
CREATE INDEX idx_demand_history_date ON demand_history(date);
CREATE INDEX idx_demand_history_product_date ON demand_history(product_id, date);

-- Create partitioned table function for better performance
CREATE OR REPLACE FUNCTION create_demand_history_partition(year_month TEXT)
RETURNS VOID AS $$
DECLARE
    partition_name TEXT := 'demand_history_' || year_month;
    start_date DATE := TO_DATE(year_month || '-01', 'YYYY-MM-DD');
    end_date DATE := start_date + INTERVAL '1 month';
BEGIN
    EXECUTE format('
        CREATE TABLE IF NOT EXISTS %I PARTITION OF demand_history
        FOR VALUES FROM (%L) TO (%L)',
        partition_name, start_date, end_date
    );
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE demand_history IS 'Historical demand data for elasticity calculation';
COMMENT ON COLUMN demand_history.seasonality_factor IS 'Multiplier for seasonal demand effects';