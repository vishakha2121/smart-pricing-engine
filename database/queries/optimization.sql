-- Optimization Queries for Dynamic Pricing

-- 1. Find Optimal Price Point
CREATE OR REPLACE FUNCTION find_optimal_price(
    product_id_param INTEGER,
    min_price DECIMAL DEFAULT NULL,
    max_price DECIMAL DEFAULT NULL,
    step DECIMAL DEFAULT 5
)
RETURNS TABLE(
    test_price DECIMAL,
    predicted_demand DECIMAL,
    predicted_revenue DECIMAL,
    elasticity_used DECIMAL
) AS $$
DECLARE
    product_rec RECORD;
    current_elasticity DECIMAL;
    current_demand DECIMAL;
    price_cursor DECIMAL;
BEGIN
    -- Get product details
    SELECT * INTO product_rec FROM products WHERE id = product_id_param;
    current_elasticity := get_current_elasticity(product_id_param);
    
    -- Get current demand (last 30 days average)
    SELECT AVG(quantity_sold) INTO current_demand
    FROM demand_history
    WHERE product_id = product_id_param AND date >= CURRENT_DATE - INTERVAL '30 days';
    
    current_demand := COALESCE(current_demand, 100);
    
    -- Set price range
    IF min_price IS NULL THEN
        min_price := product_rec.current_price * 0.5;
    END IF;
    IF max_price IS NULL THEN
        max_price := product_rec.current_price * 1.5;
    END IF;
    
    -- Iterate through price points
    price_cursor := min_price;
    WHILE price_cursor <= max_price LOOP
        test_price := price_cursor;
        predicted_demand := current_demand * (price_cursor / product_rec.current_price) ^ current_elasticity;
        predicted_revenue := test_price * GREATEST(predicted_demand, 0);
        elasticity_used := current_elasticity;
        
        RETURN NEXT;
        price_cursor := price_cursor + step;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 2. Batch Price Optimization
CREATE OR REPLACE FUNCTION optimize_prices_batch(
    category_filter VARCHAR DEFAULT NULL,
    max_price_change_pct DECIMAL DEFAULT 20
)
RETURNS TABLE(
    product_id INTEGER,
    product_name VARCHAR,
    current_price DECIMAL,
    recommended_price DECIMAL,
    expected_revenue_increase_pct DECIMAL
) AS $$
DECLARE
    product_rec RECORD;
    optimal_price DECIMAL;
    current_revenue DECIMAL;
    optimal_revenue DECIMAL;
BEGIN
    FOR product_rec IN 
        SELECT p.* FROM products p
        WHERE (category_filter IS NULL OR p.category = category_filter)
        AND p.is_active = TRUE
    LOOP
        -- Find optimal price
        SELECT test_price INTO optimal_price
        FROM find_optimal_price(product_rec.id)
        WHERE test_price BETWEEN product_rec.current_price * (1 - max_price_change_pct/100)
                          AND product_rec.current_price * (1 + max_price_change_pct/100)
        ORDER BY predicted_revenue DESC
        LIMIT 1;
        
        -- Calculate expected revenue change
        SELECT predicted_revenue INTO optimal_revenue
        FROM find_optimal_price(product_rec.id)
        WHERE test_price = optimal_price;
        
        current_revenue := product_rec.current_price * COALESCE(
            (SELECT AVG(quantity_sold) FROM demand_history WHERE product_id = product_rec.id AND date >= CURRENT_DATE - INTERVAL '30 days'),
            100
        );
        
        product_id := product_rec.id;
        product_name := product_rec.name;
        current_price := product_rec.current_price;
        recommended_price := optimal_price;
        expected_revenue_increase_pct := ((optimal_revenue - current_revenue) / NULLIF(current_revenue, 0)) * 100;
        
        RETURN NEXT;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 3. Demand Forecasting with Seasonality
CREATE OR REPLACE FUNCTION forecast_demand(
    product_id_param INTEGER,
    days_ahead INTEGER DEFAULT 30,
    price_scenario DECIMAL DEFAULT NULL
)
RETURNS TABLE(
    forecast_date DATE,
    predicted_demand DECIMAL,
    lower_bound DECIMAL,
    upper_bound DECIMAL,
    confidence_level DECIMAL
) AS $$
DECLARE
    product_rec RECORD;
    elasticity_val DECIMAL;
    base_demand DECIMAL;
    forecast_price DECIMAL;
    seasonal_factor DECIMAL;
    date_cursor DATE;
BEGIN
    -- Get product data
    SELECT * INTO product_rec FROM products WHERE id = product_id_param;
    elasticity_val := get_current_elasticity(product_id_param);
    forecast_price := COALESCE(price_scenario, product_rec.current_price);
    
    -- Get base demand from last 30 days average
    SELECT AVG(quantity_sold) INTO base_demand
    FROM demand_history
    WHERE product_id = product_id_param AND date >= CURRENT_DATE - INTERVAL '30 days';
    base_demand := COALESCE(base_demand, 100);
    
    -- Forecast for each day
    FOR day_offset IN 1..days_ahead LOOP
        date_cursor := CURRENT_DATE + day_offset * INTERVAL '1 day';
        
        -- Calculate seasonal factor
        IF EXTRACT(MONTH FROM date_cursor) IN (11, 12) THEN
            seasonal_factor := 1.5;  -- Holiday season
        ELSIF EXTRACT(MONTH FROM date_cursor) IN (6, 7, 8) THEN
            seasonal_factor := 1.2;  -- Summer
        ELSE
            seasonal_factor := 1.0;
        END IF;
        
        -- Weekend boost
        IF EXTRACT(DOW FROM date_cursor) IN (0, 6) THEN
            seasonal_factor := seasonal_factor * 1.3;
        END IF;
        
        -- Calculate demand using elasticity
        predicted_demand := base_demand * 
                           (forecast_price / product_rec.current_price) ^ elasticity_val *
                           seasonal_factor;
        
        -- Confidence bounds (±15%)
        lower_bound := predicted_demand * 0.85;
        upper_bound := predicted_demand * 1.15;
        confidence_level := 0.95;
        
        RETURN NEXT;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 4. Revenue Maximization Constraint Solver
CREATE OR REPLACE FUNCTION maximize_revenue(
    product_ids INTEGER[],
    budget_constraint DECIMAL DEFAULT NULL,
    inventory_constraint INTEGER DEFAULT NULL
)
RETURNS TABLE(
    product_id INTEGER,
    optimal_price DECIMAL,
    optimal_quantity DECIMAL,
    contribution_margin DECIMAL
) AS $$
DECLARE
    pid INTEGER;
    opt_price DECIMAL;
    opt_qty DECIMAL;
    margin DECIMAL;
BEGIN
    FOREACH pid IN ARRAY product_ids
    LOOP
        -- Find optimal price for product
        SELECT test_price INTO opt_price
        FROM find_optimal_price(pid)
        ORDER BY predicted_revenue DESC
        LIMIT 1;
        
        -- Calculate optimal quantity
        SELECT predicted_demand INTO opt_qty
        FROM find_optimal_price(pid)
        WHERE test_price = opt_price;
        
        -- Calculate contribution margin
        SELECT (opt_price - marginal_cost) INTO margin
        FROM products WHERE id = pid;
        
        product_id := pid;
        optimal_price := opt_price;
        optimal_quantity := opt_qty;
        contribution_margin := margin * opt_qty;
        
        RETURN NEXT;
    END LOOP;
END;
$$ LANGUAGE plpgsql;