-- Alpha Restore database
-- Run with:  npm run db:setup   (inside the server folder)
-- or import this file in MySQL Workbench / phpMyAdmin.
-- Safe to run again: existing tables and sample rows are kept.

CREATE DATABASE IF NOT EXISTS alpha_restore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE alpha_restore;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role ENUM('customer', 'staff', 'admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  section VARCHAR(60) NOT NULL,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  device_type ENUM('mobile', 'laptop', 'both') NOT NULL DEFAULT 'mobile',
  starting_price DECIMAL(10,2) NULL,
  description VARCHAR(500) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  brand VARCHAR(80) NOT NULL DEFAULT '',
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  mrp DECIMAL(10,2) NULL,
  stock INT NOT NULL DEFAULT 0,
  condition_label VARCHAR(40) NOT NULL DEFAULT '',
  image VARCHAR(255) NOT NULL DEFAULT '',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_products_category (category_id),
  INDEX idx_products_active (is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(30) NOT NULL UNIQUE,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  address VARCHAR(500) NOT NULL DEFAULT '',
  delivery_type ENUM('pickup', 'delivery') NOT NULL DEFAULT 'pickup',
  subtotal DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) NOT NULL DEFAULT 0,
  delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  coupon_code VARCHAR(40) NULL,
  payment_method ENUM('upi', 'online') NOT NULL DEFAULT 'upi',
  payment_status ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  payment_ref VARCHAR(80) NULL,
  razorpay_order_id VARCHAR(80) NULL,
  order_status ENUM('placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'placed',
  tracking_note VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NULL,
  name VARCHAR(200) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  qty INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS repairs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  repair_id VARCHAR(20) NOT NULL UNIQUE,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  device_category ENUM('Mobile', 'Laptop') NOT NULL,
  brand VARCHAR(60) NOT NULL,
  model VARCHAR(80) NOT NULL,
  problem VARCHAR(120) NOT NULL,
  description VARCHAR(1000) NOT NULL DEFAULT '',
  imei VARCHAR(40) NULL,
  address VARCHAR(500) NOT NULL DEFAULT '',
  service_mode ENUM('pickup', 'shop') NOT NULL DEFAULT 'shop',
  preferred_date DATE NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Booking Received',
  estimate DECIMAL(10,2) NULL,
  final_amount DECIMAL(10,2) NULL,
  public_note VARCHAR(500) NOT NULL DEFAULT '',
  admin_note VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_repairs_phone (phone),
  INDEX idx_repairs_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS repair_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  repair_id INT NOT NULL,
  status VARCHAR(40) NOT NULL,
  note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (repair_id) REFERENCES repairs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sell_enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  device_type ENUM('Mobile', 'Laptop') NOT NULL DEFAULT 'Mobile',
  brand_model VARCHAR(120) NOT NULL,
  condition_text VARCHAR(40) NOT NULL,
  storage_ram VARCHAR(60) NOT NULL DEFAULT '',
  expected_price DECIMAL(10,2) NULL,
  location VARCHAR(120) NOT NULL,
  notes VARCHAR(1000) NOT NULL DEFAULT '',
  photos TEXT,
  status ENUM('new', 'reviewing', 'offered', 'accepted', 'rejected', 'purchased') NOT NULL DEFAULT 'new',
  offered_price DECIMAL(10,2) NULL,
  admin_note VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  text VARCHAR(160) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS banners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  subtitle VARCHAR(255) NOT NULL DEFAULT '',
  image VARCHAR(255) NOT NULL DEFAULT '',
  link VARCHAR(255) NOT NULL DEFAULT '',
  button_text VARCHAR(40) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  type ENUM('percent', 'flat') NOT NULL DEFAULT 'percent',
  value DECIMAL(10,2) NOT NULL,
  min_order DECIMAL(10,2) NOT NULL DEFAULT 0,
  expires_at DATE NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NULL,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  rating TINYINT NOT NULL,
  comment VARCHAR(1000) NOT NULL,
  is_approved TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS settings (
  k VARCHAR(60) PRIMARY KEY,
  v TEXT
) ENGINE=InnoDB;

-- =====================================================================
-- Starting data
-- =====================================================================

-- Admin login. Email: admin@alpharestore.local   Password: Admin@12345
-- CHANGE THE PASSWORD after your first login (Admin > Settings > Account).
INSERT IGNORE INTO users (id, name, email, phone, password_hash, role)
VALUES (1, 'Alpha Restore Admin', 'admin@alpharestore.local', '9773062152', '$2a$10$3thTVJCgzdivukJcKsg6FuBHimsUOvsycbpps7kHAGhyiomqWJjJS', 'admin');

INSERT IGNORE INTO categories (id, section, name, slug, sort_order) VALUES
(1,  'Mobile Accessories', 'Mobile Covers',  'mobile-covers', 1),
(2,  'Mobile Accessories', 'Tempered Glass', 'tempered-glass', 2),
(3,  'Mobile Accessories', 'Chargers',       'chargers', 3),
(4,  'Mobile Accessories', 'Data Cables',    'data-cables', 4),
(5,  'Mobile Accessories', 'Earphones',      'earphones', 5),
(6,  'Mobile Accessories', 'Earbuds',        'earbuds', 6),
(7,  'Mobile Accessories', 'Neckbands',      'neckbands', 7),
(8,  'Mobile Accessories', 'Speakers',       'speakers', 8),
(9,  'Mobile Accessories', 'Power Banks',    'power-banks', 9),
(10, 'Laptop Accessories', 'Laptop Bags',     'laptop-bags', 1),
(11, 'Laptop Accessories', 'Mouse',           'mouse', 2),
(12, 'Laptop Accessories', 'Keyboard',        'keyboard', 3),
(13, 'Laptop Accessories', 'Laptop Chargers', 'laptop-chargers', 4),
(14, 'Laptop Accessories', 'SSD and RAM',     'ssd-and-ram', 5),
(15, 'Laptop Accessories', 'Cooling Pads',    'cooling-pads', 6),
(16, 'Laptop Accessories', 'USB Hubs',        'usb-hubs', 7),
(17, 'Second-Hand Devices', 'Used Smartphones',     'used-smartphones', 1),
(18, 'Second-Hand Devices', 'Second-Hand iPhones',  'second-hand-iphones', 2),
(19, 'Second-Hand Devices', 'Used Android Phones',  'used-android-phones', 3),
(20, 'Second-Hand Devices', 'Second-Hand Laptops',  'second-hand-laptops', 4),
(21, 'Second-Hand Devices', 'Refurbished Laptops',  'refurbished-laptops', 5);

INSERT IGNORE INTO services (id, name, slug, device_type, starting_price, description, sort_order) VALUES
(1, 'iPhone Repair',              'iphone-repair',              'mobile', NULL, 'Screen, battery, charging, camera and other iPhone problems.', 1),
(2, 'Android Repair',             'android-repair',             'mobile', NULL, 'Samsung, Xiaomi, Redmi, Realme, Oppo, Vivo, OnePlus and more.', 2),
(3, 'Display Replacement',        'display-replacement',        'mobile', NULL, 'Cracked screen, touch not working or lines on the display.', 3),
(4, 'Battery Replacement',        'battery-replacement',        'both',   NULL, 'Phone or laptop battery draining fast, swelling or not charging.', 4),
(5, 'Back Glass Replacement',     'back-glass-replacement',     'mobile', NULL, 'Broken or cracked back glass on your phone.', 5),
(6, 'Charging Jack Repair',       'charging-jack-repair',       'mobile', NULL, 'Phone not charging, loose charging port or cable not fitting.', 6),
(7, 'Motherboard Repair',         'motherboard-repair',         'both',   NULL, 'Dead phone or laptop, no display, water damage and board level faults.', 7),
(8, 'Laptop Hardware Repair',     'laptop-hardware-repair',     'laptop', NULL, 'Screen, keyboard, hinge, fan, SSD, RAM and charging port.', 8),
(9, 'Laptop Software Installation', 'laptop-software-installation', 'laptop', NULL, 'Windows install, drivers, office software and virus removal.', 9);

INSERT IGNORE INTO products (id, category_id, name, slug, brand, description, price, mrp, stock, condition_label, is_featured) VALUES
(1,  1,  'Silicone Back Cover',               'silicone-back-cover-s1',     'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 199, 299, 50, 'New', 1),
(2,  1,  'Transparent Shockproof Case',       'transparent-shockproof-s2',  'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 249, 399, 40, 'New', 0),
(3,  2,  '9H Tempered Glass Screen Guard',    'tempered-glass-9h-s3',       'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 149, 249, 100, 'New', 1),
(4,  3,  '20W Fast Charger (Type-C)',         'fast-charger-20w-s4',        'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 699, 999, 30, 'New', 1),
(5,  3,  'Dual Port Car Charger',             'dual-car-charger-s5',        'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 349, 499, 25, 'New', 0),
(6,  4,  'Type-C Data Cable 1 m',             'type-c-cable-s6',            'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 199, 299, 80, 'New', 0),
(7,  4,  'Lightning Data Cable 1 m',          'lightning-cable-s7',         'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 349, 599, 40, 'New', 0),
(8,  5,  'Wired Earphones with Mic',          'wired-earphones-s8',         'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 249, 399, 60, 'New', 0),
(9,  6,  'True Wireless Earbuds',             'wireless-earbuds-s9',        'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 1299, 2499, 20, 'New', 1),
(10, 7,  'Bluetooth Neckband',                'bluetooth-neckband-s10',     'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 899, 1599, 20, 'New', 0),
(11, 8,  'Portable Bluetooth Speaker',        'bluetooth-speaker-s11',      'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 1199, 1999, 15, 'New', 0),
(12, 9,  'Power Bank 10000 mAh',              'power-bank-10000-s12',       'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 999, 1599, 25, 'New', 1),
(13, 10, 'Laptop Backpack 15.6 inch',         'laptop-backpack-s13',        'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 899, 1499, 15, 'New', 0),
(14, 11, 'Wireless Mouse 2.4 GHz',            'wireless-mouse-s14',         'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 399, 699, 35, 'New', 1),
(15, 12, 'USB Keyboard Full Size',            'usb-keyboard-s15',           'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 499, 799, 25, 'New', 0),
(16, 13, 'Universal Laptop Charger 65 W',     'laptop-charger-65w-s16',     'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 1199, 1799, 10, 'New', 0),
(17, 14, 'SATA SSD 256 GB 2.5 inch',          'ssd-256gb-s17',              'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 1999, 2999, 12, 'New', 0),
(18, 14, 'Laptop RAM DDR4 8 GB',              'laptop-ram-ddr4-8gb-s18',    'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 2499, 3499, 10, 'New', 0),
(19, 15, 'Laptop Cooling Pad',                'cooling-pad-s19',            'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 799, 1299, 14, 'New', 0),
(20, 16, '4-Port USB 3.0 Hub',                'usb-hub-4port-s20',          'Generic', 'Sample product for testing. Edit or delete it from the admin dashboard.', 449, 799, 20, 'New', 0),
(21, 17, 'Used Smartphone 4 GB / 64 GB',      'used-smartphone-4-64-s21',   'Used',    'Sample product for testing. Edit or delete it from the admin dashboard.', 6999, NULL, 1, 'Good', 0),
(22, 18, 'Second-Hand iPhone 11 64 GB',       'second-hand-iphone-11-s22',  'Apple',   'Sample product for testing. Edit or delete it from the admin dashboard.', 17999, NULL, 1, 'Good', 1),
(23, 19, 'Used Android Phone 6 GB / 128 GB',  'used-android-6-128-s23',     'Used',    'Sample product for testing. Edit or delete it from the admin dashboard.', 9999, NULL, 1, 'Good', 0),
(24, 20, 'Second-Hand Laptop Core i5 8 GB / 256 GB', 'second-hand-laptop-i5-s24', 'Used', 'Sample product for testing. Edit or delete it from the admin dashboard.', 16999, NULL, 1, 'Good', 0),
(25, 21, 'Refurbished Laptop Core i5 8 GB / 512 GB SSD', 'refurbished-laptop-i5-s25', 'Refurbished', 'Sample product for testing. Edit or delete it from the admin dashboard.', 21999, NULL, 1, 'Like new', 1);

INSERT IGNORE INTO ads (id, text, sort_order) VALUES
(1, 'SECOND-HAND MOBILE & LAPTOP AVAILABLE', 1),
(2, 'BUY & SELL OLD PHONES', 2),
(3, 'MOBILE & LAPTOP ACCESSORIES', 3),
(4, 'PROFESSIONAL REPAIR SERVICE', 4),
(5, 'DISPLAY REPLACEMENT', 5),
(6, 'BACK GLASS REPAIR', 6),
(7, 'LAPTOP SOFTWARE & HARDWARE REPAIR', 7),
(8, 'FAST REPAIR SERVICE', 8);

INSERT IGNORE INTO banners (id, title, subtitle, link, button_text, sort_order) VALUES
(1, 'Phone or laptop broken?', 'Book a repair online. Pickup available in Ahmedabad and Gandhinagar.', '/book-repair', 'Book Repair', 1),
(2, 'Second-hand phones and laptops', 'Checked devices, sold across India.', '/shop?section=Second-Hand%20Devices', 'See devices', 2),
(3, 'Got an old phone or laptop?', 'Tell us about it and get an offer from Alpha Restore.', '/sell', 'Sell your device', 3);

INSERT IGNORE INTO coupons (id, code, type, value, min_order) VALUES
(1, 'WELCOME10', 'percent', 10, 500);

INSERT IGNORE INTO settings (k, v) VALUES
('shop_name', 'Alpha Restore'),
('tagline', 'Mobile & Laptop Repair | Sales | Accessories'),
('phone', '9773062152'),
('whatsapp', '919773062152'),
('email', ''),
('address', 'D-26, Nishan Residency, New Ranip, Ahmedabad - 382470'),
('maps_link', 'https://www.google.com/maps/search/?api=1&query=D-26+Nishan+Residency+New+Ranip+Ahmedabad+382470'),
('open_hours', 'Call us to confirm shop timings'),
('service_areas', 'Repair pickup and visits in Ahmedabad and Gandhinagar. Second-hand device sales across India.'),
('upi_id', ''),
('upi_name', 'Alpha Restore'),
('delivery_charge', '50'),
('free_delivery_above', '1000'),
('seo_description', 'Alpha Restore in New Ranip, Ahmedabad. Mobile and laptop repair, second-hand phones and laptops, and mobile and laptop accessories.');
