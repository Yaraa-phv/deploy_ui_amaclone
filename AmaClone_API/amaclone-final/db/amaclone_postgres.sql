-- =============================================================================
--  AmaClone — PostgreSQL Schema + Sample Data
--  Run this script ONCE before starting the Spring Boot application.
--
--  Usage:
--    psql -U postgres -c "CREATE DATABASE amaclone;"
--    psql -U postgres -d amaclone -f db/amaclone_postgres.sql
--
--  Demo credentials after seeding:
--    Email   : john.doe@example.com
--    Password: password123
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- for gen_random_uuid()

-- ---------------------------------------------------------------------------
-- Drop tables in reverse dependency order (safe re-run)
-- ---------------------------------------------------------------------------
DROP TABLE IF EXISTS wishlist_items   CASCADE;
DROP TABLE IF EXISTS cart_items       CASCADE;
DROP TABLE IF EXISTS order_items      CASCADE;
DROP TABLE IF EXISTS orders           CASCADE;
DROP TABLE IF EXISTS reviews          CASCADE;
DROP TABLE IF EXISTS product_features CASCADE;
DROP TABLE IF EXISTS product_images   CASCADE;
DROP TABLE IF EXISTS products         CASCADE;
DROP TABLE IF EXISTS addresses        CASCADE;
DROP TABLE IF EXISTS users            CASCADE;
DROP TABLE IF EXISTS categories       CASCADE;

-- ===========================================================================
--  CATEGORIES
-- ===========================================================================
CREATE TABLE categories (
    id          VARCHAR(50)  PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    image       TEXT,
    description VARCHAR(1000)
);

-- ===========================================================================
--  USERS
-- ===========================================================================
CREATE TABLE users (
    id           VARCHAR(100) PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    email        VARCHAR(150) NOT NULL UNIQUE,
    password     VARCHAR(255),
    avatar       TEXT,
    phone        VARCHAR(30),
    member_since VARCHAR(20),
    role         VARCHAR(30)  NOT NULL DEFAULT 'ROLE_CUSTOMER'
);

-- ===========================================================================
--  ADDRESSES
-- ===========================================================================
CREATE TABLE addresses (
    id         VARCHAR(100) PRIMARY KEY,
    name       VARCHAR(100),
    street     VARCHAR(200),
    city       VARCHAR(100),
    state      VARCHAR(100),
    zip        VARCHAR(20),
    country    VARCHAR(100),
    phone      VARCHAR(30),
    is_default BOOLEAN DEFAULT FALSE,
    user_id    VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

-- ===========================================================================
--  PRODUCTS
-- ===========================================================================
CREATE TABLE products (
    id             VARCHAR(50)   PRIMARY KEY,
    name           VARCHAR(200)  NOT NULL,
    price          NUMERIC(10,2) NOT NULL,
    original_price NUMERIC(10,2),
    category       VARCHAR(100),
    category_id    VARCHAR(50)   REFERENCES categories(id) ON DELETE SET NULL,
    rating         NUMERIC(3,1),
    reviews        INTEGER DEFAULT 0,
    image          TEXT,
    description    VARCHAR(2000),
    in_stock       BOOLEAN DEFAULT TRUE,
    brand          VARCHAR(100)
);

CREATE TABLE product_images (
    product_id VARCHAR(50) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url  TEXT        NOT NULL
);

CREATE TABLE product_features (
    product_id VARCHAR(50) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    feature    VARCHAR(300) NOT NULL
);

-- ===========================================================================
--  REVIEWS
-- ===========================================================================
CREATE TABLE reviews (
    id         VARCHAR(50)  PRIMARY KEY,
    product_id VARCHAR(50)  NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_name  VARCHAR(100),
    rating     INTEGER      NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title      VARCHAR(200),
    comment    VARCHAR(2000),
    date       VARCHAR(20),
    verified   BOOLEAN DEFAULT FALSE,
    helpful    INTEGER DEFAULT 0
);

-- ===========================================================================
--  ORDERS
-- ===========================================================================
CREATE TABLE orders (
    id               VARCHAR(50)   PRIMARY KEY,
    date             VARCHAR(20),
    status           VARCHAR(50),
    total            NUMERIC(10,2),
    user_id          VARCHAR(100)  REFERENCES users(id) ON DELETE SET NULL,
    shipping_name    VARCHAR(100),
    shipping_street  VARCHAR(200),
    shipping_city    VARCHAR(100),
    shipping_state   VARCHAR(100),
    shipping_zip     VARCHAR(20),
    shipping_country VARCHAR(100)
);

CREATE TABLE order_items (
    id         VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    order_id   VARCHAR(50)  NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(50),
    name       VARCHAR(200),
    quantity   INTEGER      NOT NULL DEFAULT 1,
    price      NUMERIC(10,2),
    image      TEXT
);

-- ===========================================================================
--  CART ITEMS
-- ===========================================================================
CREATE TABLE cart_items (
    id         VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id    VARCHAR(100) NOT NULL,
    product_id VARCHAR(50)  NOT NULL,
    name       VARCHAR(200),
    price      NUMERIC(10,2),
    image      TEXT,
    in_stock   BOOLEAN DEFAULT TRUE,
    quantity   INTEGER NOT NULL DEFAULT 1,
    UNIQUE (user_id, product_id)
);

-- ===========================================================================
--  WISHLIST ITEMS
-- ===========================================================================
CREATE TABLE wishlist_items (
    id             VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id        VARCHAR(100) NOT NULL,
    product_id     VARCHAR(50)  NOT NULL,
    name           VARCHAR(200),
    price          NUMERIC(10,2),
    original_price NUMERIC(10,2),
    image          TEXT,
    rating         NUMERIC(3,1),
    in_stock       BOOLEAN DEFAULT TRUE,
    UNIQUE (user_id, product_id)
);

-- ===========================================================================
--  INDEXES  (speeds up the most common look-ups)
-- ===========================================================================
CREATE INDEX idx_products_category_id   ON products(category_id);
CREATE INDEX idx_products_brand         ON products(brand);
CREATE INDEX idx_reviews_product_id     ON reviews(product_id);
CREATE INDEX idx_orders_user_id         ON orders(user_id);
CREATE INDEX idx_order_items_order_id   ON order_items(order_id);
CREATE INDEX idx_addresses_user_id      ON addresses(user_id);
CREATE INDEX idx_cart_items_user_id     ON cart_items(user_id);
CREATE INDEX idx_wishlist_items_user_id ON wishlist_items(user_id);

-- ===========================================================================
--  SAMPLE DATA
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
INSERT INTO categories (id, name, image, description) VALUES
('electronics', 'Electronics',       'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg',      'Latest gadgets and electronic devices'),
('furniture',   'Furniture',         'https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg',    'Stylish furniture for your home and office'),
('fashion',     'Fashion',           'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg',    'Trendy clothing and accessories'),
('food',        'Food & Beverages',  'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',    'Organic and gourmet food products'),
('sports',      'Sports & Outdoors', 'https://images.pexels.com/photos/3490348/pexels-photo-3490348.jpeg',    'Fitness equipment and outdoor gear'),
('books',       'Books',             'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg', 'Bestsellers and educational books');

-- ---------------------------------------------------------------------------
-- Users  (password = BCrypt of "password123")
-- ---------------------------------------------------------------------------
INSERT INTO users (id, name, email, password, avatar, phone, member_since, role) VALUES
-- Demo CUSTOMER  (password = password123)
('user-001', 'John Doe', 'john.doe@example.com',
 '$2a$12$R1DviV7V1QnJ8uwsOsqwHOgTONv8VGpdvJDjWmwCg01ftwVJaVjgC',
 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
 '+1 (555) 123-4567', '2023-01-15', 'ROLE_CUSTOMER'),
-- Demo SELLER    (password = password123)
('user-002', 'Jane Smith', 'jane.smith@example.com',
 '$2a$12$R1DviV7V1QnJ8uwsOsqwHOgTONv8VGpdvJDjWmwCg01ftwVJaVjgC',
 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
 '+1 (555) 987-0001', '2023-03-10', 'ROLE_SELLER');

-- ---------------------------------------------------------------------------
-- Addresses
-- ---------------------------------------------------------------------------
INSERT INTO addresses (id, name, street, city, state, zip, country, phone, is_default, user_id) VALUES
('addr-001', 'John Doe', '123 Main St',    'New York', 'NY', '10001', 'USA', '+1 (555) 123-4567', TRUE,  'user-001'),
('addr-002', 'John Doe', '456 Oak Avenue', 'Brooklyn', 'NY', '11201', 'USA', '+1 (555) 987-6543', FALSE, 'user-001');

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
INSERT INTO products (id, name, price, original_price, category, category_id, rating, reviews, image, description, in_stock, brand) VALUES
('1',  'Premium Wireless Headphones',  299.99, 399.99, 'Electronics',      'electronics', 4.5, 1234,
 'https://images.pexels.com/photos/3825517/pexels-photo-3825517.jpeg',
 'Experience premium sound quality with these wireless over-ear headphones featuring active noise cancellation, 30-hour battery life, and premium comfort padding.',
 TRUE, 'AudioPro'),

('2',  'Smart Watch Series 5',         399.99, 499.99, 'Electronics',      'electronics', 4.7, 2341,
 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg',
 'Stay connected with this advanced smartwatch featuring health tracking, GPS, water resistance, and seamless smartphone integration.',
 TRUE, 'TechTime'),

('3',  'Professional DSLR Camera',    1299.99,1599.99, 'Electronics',      'electronics', 4.8,  567,
 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg',
 'Capture stunning photos with this professional-grade DSLR camera featuring a 24MP sensor, 4K video recording, and advanced autofocus system.',
 TRUE, 'PhotoMax'),

('4',  'Ergonomic Office Chair',       349.99, 449.99, 'Furniture',        'furniture',   4.6,  892,
 'https://images.pexels.com/photos/1957478/pexels-photo-1957478.jpeg',
 'Work comfortably all day with this premium ergonomic office chair featuring adjustable lumbar support, armrests, and breathable mesh back.',
 TRUE, 'ComfortSeating'),

('5',  'Modern Coffee Table',          199.99, 279.99, 'Furniture',        'furniture',   4.4,  445,
 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg',
 'Elevate your living room with this sleek modern coffee table featuring a tempered glass top and solid wood legs.',
 TRUE, 'ModernHome'),

('6',  'Luxury Leather Handbag',       249.99, 349.99, 'Fashion',          'fashion',     4.7,  678,
 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg',
 'Carry your essentials in style with this genuine leather handbag featuring multiple compartments and a detachable shoulder strap.',
 TRUE, 'LuxeStyle'),

('7',  'Men''s Casual Sneakers',        89.99, 129.99, 'Fashion',          'fashion',     4.5, 1123,
 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg',
 'Step out in comfort and style with these versatile casual sneakers featuring breathable mesh and cushioned sole.',
 TRUE, 'UrbanStep'),

('8',  'Organic Green Tea Set',         24.99,  34.99, 'Food & Beverages', 'food',        4.8, 2456,
 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg',
 'Enjoy the pure taste of organic green tea with this premium collection featuring 100 tea bags of various flavors.',
 TRUE, 'PureLeaf'),

('9',  'Yoga Mat Premium',              49.99,  69.99, 'Sports & Outdoors','sports',      4.6,  789,
 'https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg',
 'Practice yoga in comfort with this premium non-slip yoga mat featuring extra cushioning and eco-friendly materials.',
 TRUE, 'ZenFit'),

('10', 'Dumbbells Set',                149.99, 199.99, 'Sports & Outdoors','sports',      4.7,  534,
 'https://images.pexels.com/photos/3757376/pexels-photo-3757376.jpeg',
 'Build strength at home with this adjustable dumbbell set featuring multiple weight options and a compact storage rack.',
 TRUE, 'PowerFit'),

('11', 'Smart Home Security Camera',   129.99, 179.99, 'Electronics',      'electronics', 4.5, 1876,
 'https://images.pexels.com/photos/430208/pexels-photo-430208.jpeg',
 'Keep your home secure with this smart security camera featuring 1080p HD video, night vision, and motion detection.',
 TRUE, 'SecureHome'),

('12', 'Minimalist Desk Lamp',          39.99,  59.99, 'Furniture',        'furniture',   4.4,  321,
 'https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg',
 'Illuminate your workspace with this sleek LED desk lamp featuring adjustable brightness and color temperature.',
 TRUE, 'BrightSpace');

-- ---------------------------------------------------------------------------
-- Product Images
-- ---------------------------------------------------------------------------
INSERT INTO product_images (product_id, image_url) VALUES
('1',  'https://images.pexels.com/photos/3825517/pexels-photo-3825517.jpeg'),
('1',  'https://images.pexels.com/photos/8000618/pexels-photo-8000618.jpeg'),
('1',  'https://images.pexels.com/photos/3587478/pexels-photo-3587478.jpeg'),
('2',  'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg'),
('2',  'https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg'),
('3',  'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg'),
('3',  'https://images.pexels.com/photos/51383/photo-camera-subject-photographer-51383.jpeg'),
('4',  'https://images.pexels.com/photos/1957478/pexels-photo-1957478.jpeg'),
('4',  'https://images.pexels.com/photos/667838/pexels-photo-667838.jpeg'),
('5',  'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg'),
('5',  'https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg'),
('6',  'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg'),
('6',  'https://images.pexels.com/photos/1103970/pexels-photo-1103970.jpeg'),
('7',  'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg'),
('7',  'https://images.pexels.com/photos/1240892/pexels-photo-1240892.jpeg'),
('8',  'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg'),
('8',  'https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg'),
('9',  'https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg'),
('9',  'https://images.pexels.com/photos/4056535/pexels-photo-4056535.jpeg'),
('10', 'https://images.pexels.com/photos/3757376/pexels-photo-3757376.jpeg'),
('10', 'https://images.pexels.com/photos/3490348/pexels-photo-3490348.jpeg'),
('11', 'https://images.pexels.com/photos/430208/pexels-photo-430208.jpeg'),
('12', 'https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg');

-- ---------------------------------------------------------------------------
-- Product Features
-- ---------------------------------------------------------------------------
INSERT INTO product_features (product_id, feature) VALUES
('1',  'Active Noise Cancellation'),
('1',  '30-hour battery life'),
('1',  'Premium comfort padding'),
('1',  'Bluetooth 5.0'),
('1',  'Fast charging support'),
('2',  'Heart rate monitoring'),
('2',  'GPS tracking'),
('2',  'Water resistant up to 50m'),
('2',  '7-day battery life'),
('2',  'Fitness tracking'),
('3',  '24MP full-frame sensor'),
('3',  '4K video recording'),
('3',  'Advanced autofocus'),
('3',  'Weather-sealed body'),
('3',  'Dual card slots'),
('4',  'Adjustable lumbar support'),
('4',  'Breathable mesh back'),
('4',  '360-degree swivel'),
('4',  'Height adjustable'),
('4',  'Weight capacity: 300 lbs'),
('5',  'Tempered glass top'),
('5',  'Solid wood legs'),
('5',  'Easy assembly'),
('5',  'Dimensions: 48 x 24 x 18 inches'),
('5',  'Weight: 45 lbs'),
('6',  'Genuine leather'),
('6',  'Multiple compartments'),
('6',  'Detachable shoulder strap'),
('6',  'Gold-tone hardware'),
('6',  'Dust bag included'),
('7',  'Breathable mesh upper'),
('7',  'Cushioned insole'),
('7',  'Rubber sole'),
('7',  'Available in multiple colors'),
('7',  'Lightweight design'),
('8',  '100% organic'),
('8',  '100 tea bags'),
('8',  'Multiple flavors'),
('8',  'No artificial additives'),
('8',  'Eco-friendly packaging'),
('9',  'Non-slip surface'),
('9',  'Extra thick 6mm'),
('9',  'Eco-friendly TPE material'),
('9',  'Includes carrying strap'),
('9',  'Easy to clean'),
('10', 'Adjustable weights 5-50 lbs'),
('10', 'Compact storage rack'),
('10', 'Anti-roll design'),
('10', 'Durable construction'),
('10', 'Easy weight adjustment'),
('11', '1080p HD video'),
('11', 'Night vision'),
('11', 'Motion detection alerts'),
('11', 'Two-way audio'),
('11', 'Cloud storage compatible'),
('12', 'LED energy efficient'),
('12', 'Adjustable brightness'),
('12', 'Multiple color temperatures'),
('12', 'USB charging port'),
('12', 'Touch control');

-- ---------------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------------
INSERT INTO reviews (id, product_id, user_name, rating, title, comment, date, verified, helpful) VALUES
('r1', '1', 'John Smith',    5, 'Excellent sound quality!',    'These headphones are amazing! The noise cancellation works perfectly and the battery lasts forever. Highly recommend!', '2024-01-15', TRUE, 234),
('r2', '1', 'Sarah Johnson', 4, 'Great but a bit heavy',       'Sound quality is excellent and the ANC is top-notch. Only downside is they''re a bit heavy for long sessions.',      '2024-01-10', TRUE,  89),
('r3', '1', 'Mike Davis',    5, 'Best purchase this year',     'Worth every penny. The comfort, sound quality, and battery life are all exceptional.',                                '2024-01-05', TRUE, 156),
('r4', '2', 'Emma Wilson',   5, 'Perfect fitness companion',   'Tracks everything I need and syncs perfectly with my phone. Love the design!',                                        '2024-01-18', TRUE, 312),
('r5', '2', 'David Brown',   4, 'Great features',              'Does everything it promises. Battery life could be better but overall very satisfied.',                                '2024-01-12', TRUE, 145),
('r6', '3', 'Robert Taylor', 5, 'Professional quality',        'As a professional photographer, this camera meets all my needs. Image quality is stunning!',                          '2024-01-20', TRUE, 421),
('r7', '4', 'Lisa Anderson', 5, 'Back pain gone!',             'After switching to this chair, my back pain has significantly reduced. Great investment!',                            '2024-01-16', TRUE, 267),
('r8', '5', 'Tom Harris',    4, 'Nice design',                 'Looks great in my living room. Assembly was easy and it''s very sturdy.',                                             '2024-01-14', TRUE,  98),
('r9', '6', 'Jennifer Lee',  5, 'Luxury at its best',          'The leather quality is exceptional. Worth every dollar!',                                                            '2024-01-19', TRUE, 189);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
INSERT INTO orders (id, date, status, total, user_id, shipping_name, shipping_street, shipping_city, shipping_state, shipping_zip, shipping_country) VALUES
('ORD-2024-001', '2024-01-15', 'Delivered',  299.99, 'user-001', 'John Doe', '123 Main St', 'New York', 'NY', '10001', 'USA'),
('ORD-2024-002', '2024-01-10', 'Shipped',    549.98, 'user-001', 'John Doe', '123 Main St', 'New York', 'NY', '10001', 'USA'),
('ORD-2024-003', '2024-01-05', 'Processing',  89.99, 'user-001', 'John Doe', '123 Main St', 'New York', 'NY', '10001', 'USA');

-- ---------------------------------------------------------------------------
-- Order Items
-- ---------------------------------------------------------------------------
INSERT INTO order_items (order_id, product_id, name, quantity, price, image) VALUES
('ORD-2024-001', '1',  'Premium Wireless Headphones', 1, 299.99, 'https://images.pexels.com/photos/3825517/pexels-photo-3825517.jpeg'),
('ORD-2024-002', '4',  'Ergonomic Office Chair',      1, 349.99, 'https://images.pexels.com/photos/1957478/pexels-photo-1957478.jpeg'),
('ORD-2024-002', '5',  'Modern Coffee Table',         1, 199.99, 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg'),
('ORD-2024-003', '7',  'Men''s Casual Sneakers',       1,  89.99, 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg');

-- ===========================================================================
--  Done
-- ===========================================================================
SELECT '✅ AmaClone database seeded successfully.' AS status;
-- Demo accounts:
--   CUSTOMER : john.doe@example.com  / password123
--   SELLER   : jane.smith@example.com / password123
