-- Sample Competitor Data

INSERT INTO competitor_prices (product_id, competitor_name, competitor_website, price, market_share, price_position, is_active) VALUES
-- Airlines competitors
(1, 'Delta Airlines', 'delta.com', 425.00, 15.5, 'lower', TRUE),
(1, 'United Airlines', 'united.com', 475.00, 14.2, 'higher', TRUE),
(1, 'American Airlines', 'aa.com', 450.00, 16.0, 'equal', TRUE),
(1, 'Southwest', 'southwest.com', 399.00, 18.0, 'lower', TRUE),

(2, 'British Airways', 'britishairways.com', 1150.00, 12.0, 'lower', TRUE),
(2, 'Virgin Atlantic', 'virginatlantic.com', 1250.00, 8.0, 'higher', TRUE),
(2, 'Emirates', 'emirates.com', 1300.00, 10.0, 'higher', TRUE),

(3, 'IndiGo', 'goindigo.in', 110.00, 30.0, 'lower', TRUE),
(3, 'SpiceJet', 'spicejet.com', 125.00, 15.0, 'higher', TRUE),
(3, 'Air India', 'airindia.in', 115.00, 20.0, 'lower', TRUE),

-- Hotels competitors
(6, 'Marriott', 'marriott.com', 340.00, 12.0, 'lower', TRUE),
(6, 'Hilton', 'hilton.com', 360.00, 11.0, 'higher', TRUE),
(6, 'Hyatt', 'hyatt.com', 355.00, 8.0, 'higher', TRUE),

(7, 'Holiday Inn', 'ihg.com', 115.00, 10.0, 'lower', TRUE),
(7, 'Best Western', 'bestwestern.com', 125.00, 8.0, 'higher', TRUE),

-- E-commerce competitors
(11, 'Amazon', 'amazon.com', 279.00, 35.0, 'lower', TRUE),
(11, 'Best Buy', 'bestbuy.com', 299.00, 15.0, 'equal', TRUE),
(11, 'Walmart', 'walmart.com', 289.00, 18.0, 'lower', TRUE),

(12, 'Apple', 'apple.com', 399.00, 25.0, 'equal', TRUE),
(12, 'Samsung', 'samsung.com', 379.00, 20.0, 'lower', TRUE),
(12, 'Amazon', 'amazon.com', 389.00, 30.0, 'lower', TRUE),

(13, 'Amazon', 'amazon.com', 149.00, 40.0, 'lower', TRUE),
(13, 'Best Buy', 'bestbuy.com', 159.00, 15.0, 'equal', TRUE),
(13, 'Target', 'target.com', 155.00, 10.0, 'lower', TRUE);

SELECT 'Competitor prices seeded: ' || COUNT(*) FROM competitor_prices;