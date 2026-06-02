-- Migration 006: Create elasticity_scores table
-- Version: 1.0

CREATE TABLE IF NOT EXISTS elasticity_scores (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    calculated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    elasticity_value DECIMAL(5,3) NOT NULL,
    standard_error DECIMAL(8,6),
    confidence_interval_lower DECIMAL(5,3),
    confidence_interval_upper DECIMAL(5,3),
    p_value DECIMAL(8,6),
    r_squared DECIMAL(5,4),
    sample_size INTEGER,
    method_used VARCHAR(100) CHECK (method_used IN ('log_log_regression', 'arc_elasticity', 'instrumental_variables', 'ml_estimation')),
    data_start_date DATE,
    data_end_date DATE,
    is_current BOOLEAN DEFAULT FALSE,
    metadata JSONB,
    created_by VARCHAR(100)
);

-- Create indexes
CREATE INDEX idx_elasticity_scores_product_id ON elasticity_scores(product_id);
CREATE INDEX idx_elasticity_scores_calculated_date ON elasticity_scores(calculated_date);
CREATE INDEX idx_elasticity_scores_is_current ON elasticity_scores(is_current);

-- Function to get latest elasticity for a product
CREATE OR REPLACE FUNCTION get_current_elasticity(product_id_param INTEGER)
RETURNS DECIMAL AS $$
DECLARE
    current_elasticity DECIMAL;
BEGIN
    SELECT elasticity_value INTO current_elasticity
    FROM elasticity_scores
    WHERE product_id = product_id_param AND is_current = TRUE
    ORDER BY calculated_date DESC
    LIMIT 1;
    
    RETURN COALESCE(current_elasticity, -1.5);
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE elasticity_scores IS 'Historical price elasticity calculations';