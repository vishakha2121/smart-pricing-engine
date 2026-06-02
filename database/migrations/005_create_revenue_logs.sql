-- Migration 005: Create revenue_logs table
-- Version: 1.0

CREATE TABLE IF NOT EXISTS revenue_logs (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    actual_revenue DECIMAL(15,2) NOT NULL,
    predicted_revenue DECIMAL(15,2),
    price_optimized DECIMAL(12,2),
    optimization_algorithm VARCHAR(100),
    forecast_error DECIMAL(10,4) GENERATED ALWAYS AS (actual_revenue - predicted_revenue) STORED,
    absolute_percentage_error DECIMAL(10,4),
    daily_units_sold INTEGER,
    daily_price_avg DECIMAL(12,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_revenue_logs_product_id ON revenue_logs(product_id);
CREATE INDEX idx_revenue_logs_date ON revenue_logs(date);
CREATE INDEX idx_revenue_logs_product_date ON revenue_logs(product_id, date);

-- Create view for daily revenue summary
CREATE OR REPLACE VIEW daily_revenue_summary AS
SELECT 
    date,
    COUNT(DISTINCT product_id) as products_count,
    SUM(actual_revenue) as total_revenue,
    AVG(forecast_error) as avg_forecast_error,
    AVG(absolute_percentage_error) as avg_mape
FROM revenue_logs
GROUP BY date
ORDER BY date DESC;

COMMENT ON TABLE revenue_logs IS 'Daily revenue tracking and forecast accuracy';