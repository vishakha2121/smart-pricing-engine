-- Sample Transaction/Revenue Logs for last 30 days

DO $$
DECLARE
    product_rec RECORD;
    current_date DATE;
    daily_revenue DECIMAL;
    daily_units INTEGER;
    daily_price DECIMAL;
BEGIN
    FOR product_rec IN SELECT id, current_price FROM products LOOP
        FOR day_offset IN 0..29 LOOP
            current_date := CURRENT_DATE - day_offset * INTERVAL '1 day';
            
            -- Get actual demand from history
            SELECT quantity_sold, price_at_time INTO daily_units, daily_price
            FROM demand_history
            WHERE product_id = product_rec.id AND date = current_date;
            
            IF FOUND THEN
                daily_revenue := daily_units * daily_price;
                
                INSERT INTO revenue_logs (
                    product_id, date, actual_revenue, predicted_revenue,
                    price_optimized, optimization_algorithm, daily_units_sold,
                    daily_price_avg, absolute_percentage_error
                ) VALUES (
                    product_rec.id, current_date, daily_revenue,
                    daily_revenue * (0.9 + random() * 0.2),  -- Predicted with ±10% error
                    product_rec.current_price,
                    CASE WHEN random() > 0.5 THEN 'rl_dynamic' ELSE 'static' END,
                    daily_units, daily_price,
                    ABS(1 - ((0.9 + random() * 0.2))) * 100
                );
            END IF;
        END LOOP;
    END LOOP;
END $$;

SELECT 'Transaction logs seeded: ' || COUNT(*) || ' records' FROM revenue_logs;