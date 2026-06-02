-- Migration 004: Create simulations table
-- Version: 1.0

CREATE TABLE IF NOT EXISTS simulations (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    simulated_price DECIMAL(12,2) NOT NULL,
    current_price DECIMAL(12,2) NOT NULL,
    predicted_demand DECIMAL(15,2),
    predicted_revenue DECIMAL(15,2),
    confidence_interval_lower DECIMAL(15,2),
    confidence_interval_upper DECIMAL(15,2),
    elasticity_used DECIMAL(5,3),
    rl_action_taken VARCHAR(50),
    reward_value DECIMAL(10,4),
    simulation_days INTEGER DEFAULT 30,
    scenario_name VARCHAR(255),
    simulation_type VARCHAR(50) CHECK (simulation_type IN ('what_if', 'monte_carlo', 'scenario', 'optimization')),
    status simulation_status DEFAULT 'pending',
    error_message TEXT,
    result_metadata JSONB,
    created_by VARCHAR(100),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_simulations_product_id ON simulations(product_id);
CREATE INDEX idx_simulations_timestamp ON simulations(timestamp);
CREATE INDEX idx_simulations_status ON simulations(status);
CREATE INDEX idx_simulations_type ON simulations(simulation_type);

-- Create function to calculate simulation statistics
CREATE OR REPLACE FUNCTION get_simulation_stats(product_id_param INTEGER)
RETURNS TABLE(
    avg_predicted_revenue DECIMAL,
    min_predicted_revenue DECIMAL,
    max_predicted_revenue DECIMAL,
    total_simulations BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        AVG(predicted_revenue)::DECIMAL,
        MIN(predicted_revenue)::DECIMAL,
        MAX(predicted_revenue)::DECIMAL,
        COUNT(*)::BIGINT
    FROM simulations
    WHERE product_id = product_id_param
    AND status = 'completed';
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE simulations IS 'Historical price simulations and what-if analyses';