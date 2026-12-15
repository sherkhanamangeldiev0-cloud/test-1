
-- FUTSAL PRO DATABASE

-- TABLE 1: PRODUCTS

CREATE TABLE IF NOT EXISTS products (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    name TEXT NOT NULL,

    category TEXT NOT NULL,

    price INTEGER NOT NULL,

    description TEXT,

    emoji TEXT

);


-- TABLE 2: USERS

CREATE TABLE IF NOT EXISTS users (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    name TEXT NOT NULL,

    email TEXT NOT NULL UNIQUE,

    password_hash TEXT NOT NULL

);


-- TABLE 3: ORDERS

CREATE TABLE IF NOT EXISTS orders (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER NOT NULL,

    product_id INTEGER NOT NULL,

    quantity INTEGER NOT NULL,

    FOREIGN KEY (user_id) REFERENCES users(id),

    FOREIGN KEY (product_id) REFERENCES products(id)

);


-- INSERT PRODUCTS

INSERT OR IGNORE INTO products
(id, name, category, price, description, emoji)
VALUES

(1, 'Argentina Home Jersey',
'Jerseys', 3200,
'Sky blue and white football jersey.', '👕'),

(2, 'Real Madrid Training Jersey',
'Jerseys', 2800,
'Comfortable training jersey.', '👕'),

(3, 'Nike Phantom Boots',
'Boots', 6500,
'Football boots for control and accuracy.', '👟'),

(4, 'Adidas Predator Boots',
'Boots', 7200,
'Boots for confident movement.', '🥾'),

(5, 'Futsal Match Ball',
'Balls', 2400,
'Durable indoor football ball.', '⚽'),

(6, 'Classic Training Ball',
'Balls', 1800,
'Football for everyday practice.', '⚽'),

(7, 'Shin Guards',
'Accessories', 900,
'Lightweight football protection.', '🛡️'),

(8, 'Football Socks',
'Accessories', 650,
'Comfortable football socks.', '🧦');
CREATE TABLE IF NOT EXISTS stock (sku TEXT PRIMARY KEY, qty INTEGER CHECK(qty>=0));
CREATE TABLE IF NOT EXISTS purchases (
 ref TEXT PRIMARY KEY, customer TEXT, delivery TEXT, items TEXT, total INTEGER,
 status TEXT DEFAULT 'Received', created TEXT DEFAULT CURRENT_TIMESTAMP);
