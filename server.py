
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib
import json
import re
import secrets
import sqlite3

# Project settings
BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "shop.db"

HOST = "localhost"
PORT = 8000


# Connect to database
def get_connection():

    connection = sqlite3.connect(DB_PATH)

    connection.row_factory = sqlite3.Row

    connection.execute("PRAGMA foreign_keys = ON")

    return connection


# Create database and tables
def initialize_database():

    connection = get_connection()

    sql_file = BASE_DIR / "database.sql"

    connection.executescript(
        sql_file.read_text(encoding="utf-8")
    )

    connection.commit()
    connection.close()


# Hash password before saving
def hash_password(password):

    salt = secrets.token_hex(16)

    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        120000
    ).hex()

    return salt + "$" + password_hash


# Main server class
class ShopHandler(SimpleHTTPRequestHandler):

    def __init__(self, *args, **kwargs):

        super().__init__(
            *args,
            directory=str(BASE_DIR),
            **kwargs
        )

    # Send JSON response
    def send_json(self, data, status=200):

        body = json.dumps(data).encode("utf-8")

        self.send_response(status)

        self.send_header(
            "Content-Type",
            "application/json; charset=utf-8"
        )

        self.send_header(
            "Content-Length",
            str(len(body))
        )

        self.end_headers()

        self.wfile.write(body)

    # Read information sent by JavaScript
    def read_json(self):

        length = int(
            self.headers.get("Content-Length", "0")
        )

        if length > 100000:
            raise ValueError("Request is too large.")

        raw = self.rfile.read(length).decode("utf-8")

        return json.loads(raw or "{}")

    # GET requests
    def do_GET(self):

        if self.path == "/api/products":

            connection = get_connection()

            products = connection.execute(
                """
                SELECT id, name, category, price,
                       description, emoji
                FROM products
                ORDER BY id
                """
            ).fetchall()

            connection.close()

            self.send_json([
                dict(product) for product in products
            ])

        else:

            super().do_GET()

    # POST requests
    def do_POST(self):

        try:

            data = self.read_json()

            if self.path == "/api/register":

                self.register_user(data)

            elif self.path == "/api/orders":

                self.create_orders(data)

            else:

                self.send_json(
                    {"error": "API route not found."},
                    404
                )

        except (ValueError, json.JSONDecodeError) as error:

            self.send_json(
                {"error": str(error) or "Invalid request."},
                400
            )

        except sqlite3.IntegrityError:

            self.send_json(
                {"error": "Email already registered or invalid order."},
                409
            )

    # Register customer
    def register_user(self, data):

        name = str(data.get("name", "")).strip()

        email = str(data.get("email", "")).strip().lower()

        password = str(data.get("password", ""))

        if len(name) < 2 or len(name) > 80:

            self.send_json(
                {"error": "Enter a valid name."},
                400
            )

            return

        if not re.fullmatch(
            r"[^@\s]+@[^@\s]+\.[^@\s]+",
            email
        ):

            self.send_json(
                {"error": "Enter a valid email."},
                400
            )

            return

        if len(password) < 8:

            self.send_json(
                {"error": "Password must have 8 characters."},
                400
            )

            return

        connection = get_connection()

        cursor = connection.execute(
            """
            INSERT INTO users
            (name, email, password_hash)
            VALUES (?, ?, ?)
            """,
            (name, email, hash_password(password))
        )

        connection.commit()

        user_id = cursor.lastrowid

        connection.close()

        self.send_json(
            {
                "message": "Registration successful.",
                "user_id": user_id
            },
            201
        )

    # Save orders
    def create_orders(self, data):

        user_id = data.get("user_id")

        items = data.get("items")

        if (
            not isinstance(user_id, int)
            or not isinstance(items, list)
            or not items
        ):

            self.send_json(
                {"error": "Invalid order information."},
                400
            )

            return

        connection = get_connection()

        user = connection.execute(
            "SELECT id FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if user is None:

            connection.close()

            self.send_json(
                {"error": "User not found."},
                404
            )

            return

        order_ids = []

        try:

            for item in items:

                product_id = item.get("product_id")

                quantity = item.get("quantity")

                if (
                    not isinstance(product_id, int)
                    or not isinstance(quantity, int)
                    or quantity < 1
                    or quantity > 50
                ):

                    raise ValueError("Invalid product quantity.")

                product = connection.execute(
                    "SELECT id FROM products WHERE id = ?",
                    (product_id,)
                ).fetchone()

                if product is None:

                    raise ValueError("Product does not exist.")

                cursor = connection.execute(
                    """
                    INSERT INTO orders
                    (user_id, product_id, quantity)
                    VALUES (?, ?, ?)
                    """,
                    (user_id, product_id, quantity)
                )

                order_ids.append(cursor.lastrowid)

            connection.commit()

        except Exception:

            connection.rollback()

            connection.close()

            raise

        connection.close()

        self.send_json(
            {
                "message": "Order saved.",
                "order_ids": order_ids
            },
            201
        )


# Start server
if __name__ == "__main__":

    initialize_database()

    server = ThreadingHTTPServer(
        (HOST, PORT),
        ShopHandler
    )

    print("FUTSAL PRO is running!")

    print("Open http://localhost:8000")

    try:

        server.serve_forever()

    except KeyboardInterrupt:

        print("Server stopped.")

        server.server_close()
