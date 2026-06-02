-- Sample Products Data
-- Industry: Airlines, Hotels, E-commerce

INSERT INTO products (name, category, description, base_price, current_price, marginal_cost, elasticity_score, inventory_count, min_price, max_price) VALUES
-- Airlines
('Premium Economy - NYC to LAX', 'Airlines', 'Non-stop flight with extra legroom', 450.00, 450.00, 120.00, -1.8, 200, 300.00, 800.00),
('Business Class - JFK to LHR', 'Airlines', 'International business class with lounge access', 1200.00, 1200.00, 350.00, -1.2, 50, 800.00, 2000.00),
('Economy - DEL to BOM', 'Airlines', 'Domestic economy class', 120.00, 120.00, 45.00, -2.2, 1000, 80.00, 250.00),
('First Class - CDG to DXB', 'Airlines', 'Luxury first class experience', 2500.00, 2500.00, 600.00, -0.9, 20, 1800.00, 3500.00),
('Budget - STN to BCN', 'Airlines', 'No-frills budget flight', 45.00, 45.00, 20.00, -2.5, 500, 25.00, 100.00),

-- Hotels
('Luxury Suite - Downtown', 'Hotels', '5-star suite with city view', 350.00, 350.00, 120.00, -1.5, 20, 200.00, 600.00),
('Standard Room - Airport', 'Hotels', 'Convenient airport hotel', 120.00, 120.00, 45.00, -2.0, 80, 80.00, 200.00),
('Resort Villa - Beachfront', 'Hotels', 'Private beach access villa', 450.00, 450.00, 150.00, -1.3, 15, 300.00, 800.00),
('Budget Hostel - City Center', 'Hotels', 'Shared dormitory', 35.00, 35.00, 15.00, -2.8, 150, 20.00, 60.00),
('Boutique Hotel - Old Town', 'Hotels', 'Charming boutique experience', 180.00, 180.00, 60.00, -1.6, 40, 120.00, 300.00),

-- E-commerce
('Noise Cancelling Headphones', 'E-commerce', 'Premium wireless headphones', 299.00, 299.00, 120.00, -1.6, 500, 199.00, 399.00),
('Smart Watch Pro', 'E-commerce', 'Fitness tracking smartwatch', 399.00, 399.00, 180.00, -1.4, 400, 299.00, 499.00),
('Wireless Earbuds', 'E-commerce', 'True wireless earbuds', 159.00, 159.00, 60.00, -1.9, 800, 99.00, 199.00),
('Gaming Laptop', 'E-commerce', 'High-performance gaming laptop', 1299.00, 1299.00, 800.00, -1.1, 100, 999.00, 1599.00),
('Smartphone Pro Max', 'E-commerce', 'Latest flagship smartphone', 1099.00, 1099.00, 650.00, -1.2, 300, 899.00, 1299.00),
('Tablet 10-inch', 'E-commerce', 'Versatile tablet for work and play', 329.00, 329.00, 180.00, -1.5, 600, 249.00, 399.00),
('Fitness Tracker', 'E-commerce', 'Basic fitness tracker', 49.00, 49.00, 20.00, -2.1, 1200, 29.00, 69.00),
('Wireless Keyboard', 'E-commerce', 'Mechanical wireless keyboard', 89.00, 89.00, 35.00, -1.8, 800, 59.00, 119.00);

SELECT 'Products seeded: ' || COUNT(*) FROM products;