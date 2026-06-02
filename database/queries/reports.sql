-- Report Queries for Dashboard and Export

-- 1. Executive Summary Report
CREATE OR REPLACE FUNCTION get_executive_summary(start_date DATE, end_date DATE)
RETURNS TABLE(
    metric_name TEXT,
    metric_value DECIMAL,
    previous_period_value DECIMAL,
    change_pct DECIMAL
) AS $$
BEGIN
    -- Total Revenue
    RETURN QUERY
    SELECT 'Total Revenue'::TEXT, 
           COALESCE(SUM(actual_revenue), 0),
           COALESCE((SELECT SUM(actual_revenue) FROM revenue_logs 
                     WHERE date BETWEEN start_date - INTERVAL '30 days' AND end_date - INTERVAL '30 days'), 0),
           NULL::DECIMAL;
    
    -- Average Order Value
    RETURN QUERY
    SELECT 'Average Order Value'::TEXT,
           COALESCE(AVG(actual_revenue / NULLIF(daily_units_sold, 0)), 0),
           COALESCE((SELECT AVG(actual_revenue / NULLIF(daily_units_sold, 0)) FROM revenue_logs 
                     WHERE date BETWEEN start_date - INTERVAL '30 days' AND end_date - INTERVAL '30 days'), 0),
           NULL::DECIMAL;
    
    -- Total Units Sold
    RETURN QUERY
    SELECT 'Total Units Sold'::TEXT,
           COALESCE(SUM(daily_units_sold), 0),
           COALESCE((SELECT SUM(daily_units_sold) FROM revenue_logs 
                     WHERE date BETWEEN start_date - INTERVAL '30 days' AND end_date - INTERVAL '30 days'), 0),
           NULL::DECIMAL;
END;
$$ LANGUAGE plpgsql;

-- 2. Product Performance Report
CREATE OR REPLACE FUNCTION get_product_performance(product_id_param INTEGER, days_param INTEGER DEFAULT 30)
RETURNS TABLE(
    date DATE,
    revenue DECIMAL,
    units_sold INTEGER,
    avg_price DECIMAL,
    forecast_accuracy DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.date,
        r.actual_revenue,
        r.daily_units_sold,
        r.daily_price_avg,
        100 - r.absolute_percentage_error as forecast_accuracy
    FROM revenue_logs r
    WHERE r.product_id = product_id_param
    AND r.date >= CURRENT_DATE - (days_param || ' days')::INTERVAL
    ORDER BY r.date DESC;
END;
$$ LANGUAGE plpgsql;

-- 3. Competitor Market Share Report
CREATE OR REPLACE VIEW competitor_market_share AS
SELECT 
    competitor_name,
    COUNT(DISTINCT product_id) as products_tracked,
    AVG(price) as avg_price,
    AVG(market_share) as avg_market_share,
    COUNT(CASE WHEN price_position = 'lower' THEN 1 END) as lower_price_count,
    COUNT(CASE WHEN price_position = 'higher' THEN 1 END) as higher_price_count
FROM competitor_prices
WHERE is_active = TRUE
GROUP BY competitor_name
ORDER BY avg_market_share DESC;

-- 4. Price Optimization Impact Report
CREATE OR REPLACE VIEW price_optimization_impact AS
SELECT 
    p.id as product_id,
    p.name,
    p.current_price,
    e.elasticity_value,
    COALESCE(r.actual_revenue, 0) as revenue_after_optimization,
    COALESCE(r_prev.actual_revenue, 0) as revenue_before_optimization,
    CASE 
        WHEN r_prev.actual_revenue > 0 
        THEN ((r.actual_revenue - r_prev.actual_revenue) / r_prev.actual_revenue) * 100
        ELSE 0
    END as revenue_improvement_pct
FROM products p
JOIN elasticity_scores e ON p.id = e.product_id AND e.is_current = TRUE
LEFT JOIN revenue_logs r ON p.id = r.product_id AND r.date >= CURRENT_DATE - INTERVAL '7 days'
LEFT JOIN revenue_logs r_prev ON p.id = r_prev.product_id 
    AND r_prev.date BETWEEN CURRENT_DATE - INTERVAL '14 days' AND CURRENT_DATE - INTERVAL '8 days';

-- 5. Alert Generation Query
CREATE OR REPLACE FUNCTION get_price_alerts()
RETURNS TABLE(
    alert_type TEXT,
    product_id INTEGER,
    product_name TEXT,
    message TEXT,
    severity TEXT
) AS $$
BEGIN
    -- Low inventory alerts
    RETURN QUERY
    SELECT 'inventory'::TEXT, p.id, p.name,
           format('Low inventory: only %s units remaining', p.inventory_count),
           CASE WHEN p.inventory_count < 50 THEN 'critical' ELSE 'high' END
    FROM products p
    WHERE p.inventory_count < 100;
    
    -- High elasticity alerts
    RETURN QUERY
    SELECT 'elasticity'::TEXT, p.id, p.name,
           format('High price sensitivity detected (elasticity: %s)', e.elasticity_value::TEXT),
           'medium'
    FROM products p
    JOIN elasticity_scores e ON p.id = e.product_id AND e.is_current = TRUE
    WHERE e.elasticity_value < -2;
    
    -- Price war detection
    RETURN QUERY
    SELECT 'price_war'::TEXT, cp.product_id, p.name,
           'Multiple competitors have dropped prices significantly',
           'high'
    FROM competitor_prices cp
    JOIN products p ON cp.product_id = p.id
    WHERE cp.timestamp >= CURRENT_DATE - INTERVAL '7 days'
    GROUP BY cp.product_id, p.name
    HAVING COUNT(CASE WHEN cp.price < p.current_price * 0.9 THEN 1 END) >= 3;
END;
$$ LANGUAGE plpgsql;