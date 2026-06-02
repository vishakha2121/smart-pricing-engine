-- Sample Demand History Data
-- Generates 90 days of demand for each product

DO $$
DECLARE
    product_rec RECORD;
    current_date DATE;
    base_demand INTEGER;
    price_variation DECIMAL;
    seasonal_factor DECIMAL;
    random_factor DECIMAL;
    demand INTEGER;
    price DECIMAL;
BEGIN
    FOR product_rec IN SELECT id, elasticity_score, base_price, current_price FROM products LOOP
        FOR day_offset IN 0..89 LOOP
            current_date := CURRENT_DATE - (90 - day_offset) * INTERVAL '1 day';
            
            -- Calculate price variation (±15%)
            price_variation := 0.85 + (random() * 0.3);
            price := product_rec.current_price * price_variation;
            
            -- Base demand (100-1000 units depending on product)
            base_demand := 100 + (product_rec.id * 50) % 900;
            
            -- Seasonal factors
            IF EXTRACT(MONTH FROM current_date) IN (11, 12) THEN
                seasonal_factor := 1.5;  -- Holiday season
            ELSIF EXTRACT(MONTH FROM current_date) IN (6, 7, 8) THEN
                seasonal_factor := 1.2;  -- Summer
            ELSE
                seasonal_factor := 1.0;
            END IF;
            
            -- Weekend boost
            IF EXTRACT(DOW FROM current_date) IN (0, 6) THEN
                seasonal_factor := seasonal_factor * 1.3;
            END IF;
            
            -- Random variation (±20%)
            random_factor := 0.8 + (random() * 0.4);
            
            -- Calculate demand using elasticity
            demand := base_demand * 
                      (price / product_rec.base_price) ^ product_rec.elasticity_score *
                      seasonal_factor * random_factor;
            
            demand := GREATEST(1, demand::INTEGER);
            
            INSERT INTO demand_history (
                product_id, date, quantity_sold, price_at_time,
                seasonality_factor, promotion_flag, competitor_avg_price,
                day_of_week, is_holiday
            ) VALUES (
                product_rec.id, current_date, demand, price,
                seasonal_factor, random() > 0.8,
                price * (0.9 + random() * 0.2),  -- Competitor price ±10%
                EXTRACT(DOW FROM current_date),
                CASE WHEN EXTRACT(MONTH FROM current_date) = 12 AND EXTRACT(DAY FROM current_date) = 25 THEN TRUE ELSE FALSE END
            );
        END LOOP;
    END LOOP;
END $$;

SELECT 'Demand history seeded: ' || COUNT(*) || ' records' FROM demand_history;