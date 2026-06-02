-- Migration 007: Create rl_actions table
-- Version: 1.0

CREATE TABLE IF NOT EXISTS rl_actions (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    episode INTEGER NOT NULL,
    step_count INTEGER NOT NULL,
    state_features JSONB NOT NULL,
    action_taken VARCHAR(50) NOT NULL,
    action_value DECIMAL(10,4),
    reward_received DECIMAL(10,4) NOT NULL,
    next_state JSONB,
    q_value DECIMAL(10,4),
    policy_gradient DECIMAL(10,8),
    exploration_rate DECIMAL(5,4),
    is_training BOOLEAN DEFAULT TRUE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    model_version VARCHAR(50)
);

-- Create indexes
CREATE INDEX idx_rl_actions_product_id ON rl_actions(product_id);
CREATE INDEX idx_rl_actions_episode ON rl_actions(episode);
CREATE INDEX idx_rl_actions_timestamp ON rl_actions(timestamp);
CREATE INDEX idx_rl_actions_product_episode ON rl_actions(product_id, episode);

-- Create view for RL agent performance
CREATE OR REPLACE VIEW rl_performance_summary AS
SELECT 
    product_id,
    MAX(episode) as last_episode,
    AVG(reward_received) as avg_reward,
    STDDEV(reward_received) as reward_std,
    COUNT(*) as total_actions,
    AVG(exploration_rate) as avg_exploration
FROM rl_actions
WHERE is_training = TRUE
GROUP BY product_id;

COMMENT ON TABLE rl_actions IS 'Reinforcement Learning agent training history';