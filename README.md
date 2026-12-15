
# FUTSAL PRO – My Online Shop

**Student:** Sherkhan

**Grade:** 10 ENG

**My shop sells:** Football jerseys, boots, balls, and accessories.

FUTSAL PRO is an online football shop where customers can explore football products, add them to a shopping cart, register an account, and place orders.

---

# 1. My files

| File | Part | What it does |
|---|---|---|
| index.html | Frontend | Creates the main shop page and shopping cart. |
| css/style.css | Frontend | Controls the website design, colours, layout, and fonts. |
| js/shop-api.js | Frontend | Loads products, manages the cart, and sends requests to the backend. |
| register.html | Frontend | Contains the customer registration form. |
| server.py | Backend | Receives requests and communicates with the database. |
| database.sql | Database | Creates the three tables and inserts my products. |
| shop.db | Database | Stores products, users, and orders. |

# 2. Diagram

My diagram is saved in images/diagram.png.

My diagram in words:

The frontend consists of index.html, register.html, style.css, and shop-api.js. JavaScript sends requests to server.py. The backend communicates with shop.db using SQL queries. The database returns rows to the backend, and the backend sends a response to the frontend.

The frontend displays the information to the customer.

# 3. Database

My database diagram is saved in images/database.png.

I created three tables:

- products
- users
- orders

## 1. What does each table store?

The products table stores the football products, their names, prices, categories, and descriptions.

The users table stores customer names, email addresses, and password hashes.

The orders table stores which customer bought which product and how many items they ordered.

## 2. What is a primary key? Give an example.

A primary key is a column that gives every row a unique identity.

For example, products.id is the primary key in my products table. Every product has a different ID.

## 3. How does the table orders connect users and products?

The orders table connects users and products using foreign keys.

The user_id column refers to users.id, and product_id refers to products.id.

This allows my database to identify which customer ordered which product.

# 4. SQL queries

## Show all products

SELECT * FROM products;

## Show products cheaper than 3000 som

SELECT * FROM products WHERE price < 3000;

## Show products from cheap to expensive

SELECT * FROM products ORDER BY price ASC;

## Add a new user

INSERT INTO users (name, email, password_hash)
VALUES ('Aidar', 'aidar@example.com', 'sample_hash');

## Show all orders of user 1

SELECT * FROM orders WHERE user_id = 1;

# 5. In my words

## 1. What does the frontend of my shop do?

The frontend is the part of my website that customers see and use. It displays products, prices, and categories. Customers can add products to their cart and register an account.

HTML creates the structure, CSS designs the website, and JavaScript makes it interactive.

## 2. What does the backend of my shop do?

The backend works behind the website. In my project, server.py receives requests from JavaScript, checks information, communicates with the database, and sends responses.

For example, it loads products and saves customer registrations and orders.

## 3. Why does my shop need a database?

My shop needs a database to store information permanently. It keeps product details, customer accounts, and orders.

Without a database, the information could be lost when the server stops.

## 4. What happens when a user clicks Register?

1. The customer opens register.html.
2. They enter their name, email, and password.
3. JavaScript sends the information to the backend.
4. server.py checks the information.
5. The password is converted into a secure hash.
6. The backend sends an SQL INSERT query to the users table.
7. The database saves the new customer.
8. The backend sends a success response to the frontend.

## 5. What was the most difficult part? How did I solve it?

The most difficult part was understanding how the frontend, backend, and database communicate.

I solved this by separating my project into different files and using API requests. JavaScript sends information, Python processes it, and SQLite stores it.

---

# How to run my shop

1. Install Python 3.
2. Open the project folder in the terminal.
3. Run: python3 server.py
4. Open http://localhost:8000 in a browser.
5. Register an account and test the shopping cart.

The database is created automatically when the server starts.

---

# GitHub commits

1. Create FUTSAL PRO homepage
2. Add website styling
3. Add products and shopping cart
4. Create Python backend
5. Create SQLite database
6. Add registration and order functionality
7. Complete README and diagrams
