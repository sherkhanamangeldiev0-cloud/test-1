# FUTSAL PRO – My Online Shop
Student name: [SHERKHAN AMANGELDIEV]     My shop sells: Football and futsal boots in Bishkek

## 1. My files
| File | Part | What it does |
| :--- | :--- | :--- |
| `public/index.html` | Frontend | Displays the main storefront, featured boot carousel, product filters (size, surface, price), and shopping bag. |
| `public/css/style.css` | Frontend | Styles the website layout, colors, fonts (Barlow Condensed), and mobile/desktop responsiveness. |
| `public/js/shop-api.js` | Frontend | Handles user interactions, filters `catalog.json`, saves the shopping bag in the browser, and sends requests to the backend. |
| `public/register.html` | Frontend | Provides the registration and login forms so customers can create an account and view order history. |
| `public/catalog.json` | Frontend / Data | Stores the 24 football boot entries, including prices, surfaces, descriptions, and image references. |
| `server.py` | Backend | Runs the Python HTTP server, serves files from `public/`, manages 24-hour user sessions, validates orders, and calculates totals. |
| `manage.py` | Backend (Admin) | Command-line tool for staff to view orders, update delivery status, and restore stock on cancellations/returns. |
| `database.sql` | Database | Contains the SQL commands used to create the initial database tables and structure. |
| `shop.db` | Database | The SQLite database file that stores registered users, live shoe stock by EU size, and placed orders. |

---

## 2. Diagram
![Architecture Diagram](public/diagram.png)

**My diagram in words:**
1. **Request:** The user interacts with the frontend (`public/index.html` and `public/js/shop-api.js`), which sends an HTTP request (such as registering, logging in, or placing an order) to the backend (`server.py`).
2. **SQL query:** `server.py` processes the request and sends an SQL query to the SQLite database (`shop.db`) to check stock, save a new user, or record an order.
3. **Rows:** `shop.db` executes the query and returns the matching data rows (or confirms the update) back to `server.py`.
4. **Response:** `server.py` sends a JSON response back to `public/js/shop-api.js`, which updates the screen for the user (e.g., showing an order confirmation code).

---

## 3. Database
![Database Schema](public/database.png)

**1. What does each table store?**
* **`products`:** Stores the football boots available in the store, including their name, price, court surface (e.g., indoor/turf), EU size, and available stock count.
* **`users`:** Stores customer account details, including their name, email, phone number, and securely hashed password.
* **`orders`:** Stores every purchase made on the site, tracking who bought the boots, which product and size they ordered, the quantity, delivery address, total price, and order status (e.g., *Received*, *Packing*, *Delivered*).

**2. What is a primary key? Example from your tables.**
A primary key is a unique ID number assigned to every single row in a table so no two records get mixed up. For example, in my `products` table, `id` is the primary key—every boot entry has its own unique `id` number (like `1`, `2`, `3`).

**3. How does the table orders connect users and products?**
The `orders` table uses **foreign keys** (`user_id` and `product_id`) to link the other two tables together. Specifically, `user_id` points to `users.id` (showing *who* placed the order), and `product_id` points to `products.id` (showing *which boot* they bought).

---

## 4. SQL queries
| Task | SQL query |
| :--- | :--- |
| Show all products | `SELECT * FROM products;` |
| Show products cheaper than 5000 | `SELECT * FROM products WHERE price < 5000;` |
| Show products from cheap to expensive | `SELECT * FROM products ORDER BY price ASC;` |
| Add a new user | `INSERT INTO users (full_name, email, phone, password_hash) VALUES ('Azamat', 'azamat@example.com', '+996700123456', 'hashed_pw');` |
| Show all orders of user 1 | `SELECT * FROM orders WHERE user_id = 1;` |

---

## 5. In my words

**1. What does the frontend of my shop do?**
The frontend is everything the customer sees and clicks on in their browser (`index.html`, `style.css`, `shop-api.js`). It displays the 24 football boots, lets users search and filter by EU size, surface, or price, saves their shopping bag locally in the browser, and provides forms to register or checkout.

**2. What does the backend of my shop do?**
The backend (`server.py` and `manage.py`) is the brain of the store running on Python. It serves the public website files, handles user login sessions, validates phone numbers and delivery addresses, calculates the real order prices on the server so customers cannot fake prices, and updates the database.

**3. Why does my shop need a database?**
Without a database (`shop.db`), all user accounts, orders, and shoe stock counts would disappear every time the user refreshes the page or restarts the server. The database permanently saves customer data and tracks how many pairs of each EU size are left in stock.

**4. What happens when a user clicks "Register"? Write the steps.**
1. The user types their details into `register.html` and clicks the **Register** button.
2. `shop-api.js` checks that the fields are filled out properly and sends a `POST` request with the user's data to `server.py`.
3. `server.py` validates the input, hashes the password for security, and runs an `INSERT` SQL query on `shop.db`.
4. `shop.db` saves the new row in the `users` table and confirms it to `server.py`.
5. `server.py` creates a 24-hour login session and sends a success response back to the frontend, which redirects the user to the shop.

**5. What was the most difficult part? How did I solve it?**
The most difficult part was to understand how it all works, how what frontend, backend and database do. My steps to understand were: 1)ask my friends what are they and do they do,2)just ask at do explain it to me. 

## 5. Link to render (deployed website)
https://test-1-1-pklj.onrender.com
