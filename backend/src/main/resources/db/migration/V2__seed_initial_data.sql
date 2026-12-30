-- Seed Roles
INSERT IGNORE INTO roles (name, description) VALUES
('ROLE_ADMIN', 'Platform Administrator with full management access'),
('ROLE_CUSTOMER', 'Registered Customer account');

-- Seed Default Categories (Admin can add/edit/deactivate)
INSERT IGNORE INTO categories (name, slug, description, display_order, active) VALUES
('Bike & Scooter Batteries', 'bike-scooter-batteries', 'High-cranking maintenance-free two-wheeler batteries for motorcycles and scooters.', 1, TRUE),
('Car Batteries', 'car-batteries', 'Reliable automotive batteries for hatchbacks and sedans.', 2, TRUE),
('SUV & MUV Batteries', 'suv-muv-batteries', 'Heavy-duty batteries engineered for SUVs, MUVs, and high-load vehicles.', 3, TRUE),
('Bus & Truck Batteries', 'bus-truck-batteries', 'High-capacity commercial batteries for buses and heavy trucks.', 4, TRUE),
('Commercial Vehicle Batteries', 'commercial-vehicle-batteries', 'Durable batteries for LCVs, tempos, and fleet vehicles.', 5, TRUE),
('Tractor Batteries', 'tractor-batteries', 'Vibration-resistant agricultural and tractor batteries.', 6, TRUE),
('Inverter Batteries', 'inverter-batteries', 'Tall tubular and flat plate inverter batteries for long power backup.', 7, TRUE),
('Home UPS', 'home-ups', 'Pure sine wave Home UPS and inverter systems.', 8, TRUE),
('Solar Batteries', 'solar-batteries', 'Deep-cycle solar batteries designed for solar power storage.', 9, TRUE);

-- Seed Default Brands (Admin can add/edit/deactivate)
INSERT IGNORE INTO brands (name, slug, description, active) VALUES
('Exide', 'exide', 'Authorized dealer for Exide automotive and inverter batteries.', TRUE),
('Amaron', 'amaron', 'Authorized dealer for Amaron long-life automotive and two-wheeler batteries.', TRUE),
('Luminous', 'luminous', 'Authorized dealer for Luminous inverters, Home UPS, and tubular batteries.', TRUE);

-- Seed Default Service Types
INSERT IGNORE INTO service_types (name, slug, description, base_fee, estimated_duration, active) VALUES
('Battery Replacement', 'battery-replacement', 'Complete replacement of old battery with a new genuine branded battery.', 0.00, '30-45 mins', TRUE),
('Doorstep Battery Installation', 'doorstep-installation', 'On-site battery delivery, terminal cleaning, and professional installation across Pune.', 0.00, '45-60 mins', TRUE),
('Inverter Installation', 'inverter-installation', 'Safe Home UPS and inverter setup with load testing and wiring check.', 300.00, '60-90 mins', TRUE),
('Inverter Repair & Servicing', 'inverter-repair', 'Diagnostic check, PCB/fuse repair, and maintenance for Home UPS & inverters.', 250.00, '1-2 hours', TRUE),
('Battery Health Check', 'battery-health-check', 'Load testing, alternator charging check, and specific gravity inspection.', 100.00, '20-30 mins', TRUE),
('Emergency Battery Assistance', 'emergency-assistance', 'Priority jump-start or emergency battery replacement in Pune.', 200.00, '30-45 mins', TRUE);

-- Seed Configurable Website Settings (No hardcoded business credentials or fabricated details)
INSERT IGNORE INTO website_settings (setting_key, setting_value, setting_group) VALUES
('business_name', 'Pune Power & Battery Solutions', 'GENERAL'),
('business_tagline', 'Powering Every Journey. Energising Every Home.', 'GENERAL'),
('logo_url', '', 'GENERAL'),
('contact_phone', '', 'CONTACT'),
('whatsapp_number', '', 'CONTACT'),
('contact_email', '', 'CONTACT'),
('business_address', 'Pune, Maharashtra, India', 'CONTACT'),
('google_maps_embed_url', '', 'CONTACT'),
('google_maps_lat', '18.5204', 'CONTACT'),
('google_maps_lng', '73.8567', 'CONTACT'),
('working_hours', 'Mon - Sun: 9:00 AM - 9:00 PM', 'CONTACT'),
('delivery_areas', 'Kothrud, Wakad, Hinjewadi, Baner, Aundh, Viman Nagar, Hadapsar, Kharadi, Shivajinagar, Pimpri-Chinchwad, Sinhagad Road, Katraj', 'DELIVERY'),
('cod_enabled', 'true', 'PAYMENT'),
('delivery_charge_standard', '0', 'DELIVERY'),
('delivery_charge_installation', '0', 'DELIVERY'),
('free_delivery_threshold', '0', 'DELIVERY'),
('seo_title', 'Car, Bike & Inverter Battery Shop in Pune | Doorstep Installation', 'SEO'),
('seo_description', 'Trusted automotive battery dealer and inverter power solutions in Pune. Genuine Exide, Amaron & Luminous batteries with doorstep installation.', 'SEO'),
('facebook_url', '', 'SOCIAL'),
('instagram_url', '', 'SOCIAL');
