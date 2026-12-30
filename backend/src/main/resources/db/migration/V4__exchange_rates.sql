-- V4: Admin-configurable Old Battery Exchange Rates + Cart/Order Exchange support

CREATE TABLE IF NOT EXISTS exchange_rates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_slug VARCHAR(140) NOT NULL UNIQUE,
    label VARCHAR(160) NOT NULL,
    exchange_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    description VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE cart_items
    ADD COLUMN with_exchange BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE order_items
    ADD COLUMN exchange_applied BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN exchange_deduction DECIMAL(12,2) NOT NULL DEFAULT 0.00;

INSERT IGNORE INTO exchange_rates (category_slug, label, exchange_amount, description, active) VALUES
('bike-scooter-batteries', 'Two-Wheeler / Bike Old Battery', 250.00, 'Standard old bike or scooter battery exchange value', TRUE),
('car-batteries', 'Car Old Battery (35Ah - 50Ah)', 550.00, 'Standard hatchback & sedan old battery exchange value', TRUE),
('suv-muv-batteries', 'SUV / MUV Old Battery (65Ah+)', 850.00, 'Heavy-duty DIN65/DIN74 SUV old battery exchange value', TRUE),
('commercial-vehicle-batteries', 'Commercial / Three-Wheeler Old Battery', 950.00, 'LCV & three-wheeler old battery exchange value', TRUE),
('tractor-batteries', 'Tractor Old Battery (90Ah)', 1100.00, 'Agricultural tractor old battery exchange value', TRUE),
('bus-truck-batteries', 'Bus & Truck Old Battery (150Ah)', 1600.00, 'Heavy commercial truck/bus old battery exchange value', TRUE),
('inverter-batteries', 'Inverter Tubular Old Battery (150Ah)', 2200.00, 'Tall/short tubular inverter old battery exchange value', TRUE),
('solar-batteries', 'Solar Tubular Old Battery (150Ah)', 2200.00, 'Deep-cycle solar old battery exchange value', TRUE),
('home-ups', 'Old Inverter / Home UPS Unit', 500.00, 'Old Home UPS unit exchange value', TRUE);
