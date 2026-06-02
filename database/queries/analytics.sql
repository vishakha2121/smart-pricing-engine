-- Analytics Queries for Business Intelligence

-- 1. Revenue Trend Analysis
CREATE OR REPLACE VIEW revenue_trend_analysis AS
SELECT 
    date,
    SUM(actual_revenue) as total_revenue,
    SUM(actual_revenue) - LAG(SUM(actual_revenue)) OVER (ORDER BY date) as revenue_change,
    ((SUM(actual_revenue) - LAG(SUM(actual_revenue)) OVER (ORDER BY date)) / 
        NULLIF(LAG(SUM(actual_revenue)) OVER (ORDER BY date), 0)) * 100 as revenue_growth_pct
FROM revenue_logs
GROUP BY date
ORDER BY date DESC;

-- 2. Product Performance Ranking
CREATE OR REPLACE VIEW product_performance_ranking AS
SELECT 
    p.id,
    p.name,
    p.category,
    SUM(r.actual_revenue) as total_revenue_30d,
    AVG(r.actual_revenue) as avg_daily_revenue,
    COUNT(DISTINCT r.date) as active_days,
    MAX(e.elasticity_value) as current_elasticity,
    RANK() OVER (ORDER BY SUM(r.actual_revenue) DESC) as revenue_rank
FROM products p
JOIN revenue_logs r ON p.id = r.product_id
LEFT JOIN elasticity_scores e ON p.id = e.product_id AND e.is_current = TRUE
WHERE r.date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY p.id, p.name, p.category;

-- 3. Price Elasticity Distribution by Category
CREATE OR REPLACE VIEW elasticity_distribution AS
SELECT 
    p.category,
    COUNT(*) as product_count,
    AVG(e.elasticity_value) as avg_elasticity,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY e.elasticity_value) as median_elasticity,
    MIN(e.elasticity_value) as min_elasticity,
    MAX(e.elasticity_value) as max_elasticity
FROM products p
JOIN elasticity_scores e ON p.id = e.product_id AND e.is_current = TRUE
GROUP BY p.category;

-- 4. Demand Seasonality Heatmap Data
CREATE OR REPLACE VIEW seasonality_heatmap AS
SELECT 
    EXTRACT(DOW FROM date) as day_of_week,
    EXTRACT(HOUR FROM timestamp) as hour_of_day,
    AVG(quantity_sold) as avg_demand,
    PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY quantity_sold) as peak_demand
FROM demand_history
WHERE date >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY EXTRACT(DOW FROM date), EXTRACT(HOUR FROM timestamp)
ORDER BY day_of_week, hour_of_day;

-- 5. Competitor Price Index by Category
CREATE OR REPLACE VIEW competitor_price_index AS
SELECT 
    p.category,
    p.id as product_id,
    p.current_price as our_price,
    AVG(cp.price) as avg_competitor_price,
    (p.current_price / NULLIF(AVG(cp.price), 0)) * 100 as price_index
FROM products p
JOIN competitor_prices cp ON p.id = cp.product_id
WHERE cp.is_active = TRUE
GROUP BY p.category, p.id, p.current_price;

-- 6. RL Agent Learning Progress
CREATE OR REPLACE VIEW rl_learning_curve AS
SELECT 
    episode,
    AVG(reward_received) as avg_reward,
    AVG(exploration_rate) as avg_exploration,
    COUNT(*) as actions_per_episode
FROM rl_actions
GROUP BY episode
ORDER BY episode;

-- 7. Simulation Accuracy Analysis
CREATE OR REPLACE VIEW simulation_accuracy AS
SELECT 
    s.product_id,
    s.scenario_name,
    s.simulated_price,
    s.predicted_revenue,
    r.actual_revenue,
    ABS(s.predicted_revenue - r.actual_revenue) / NULLIF(r.actual_revenue, 0) * 100 as error_pct
FROM simulations s
JOIN revenue_logs r ON s.product_id = r.product_id AND r.date >= s.timestamp::date
WHERE s.status = 'completed'
AND r.date <= s.timestamp::date + s.simulation_days;