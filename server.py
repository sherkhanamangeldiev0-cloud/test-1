from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib, json, re, secrets, sqlite3, time

root = Path(__file__).resolve().parent
catalog = json.loads((root / "public/catalog.json").read_text())
prices = {str(p["id"]): p["price"] for p in catalog}
sessions = {}


def connect():
    return sqlite3.connect(root / "shop.db", timeout=10)


def initialize():
    with connect() as db:
        db.executescript((root / "database.sql").read_text())
        for p in catalog:
            for size in range(32, 39) if p["kids"] else range(38, 47):
                db.execute(
                    "INSERT OR IGNORE INTO stock VALUES (?,?)", (f"{p['id']}-{size}", 5)
                )


def field(data, key):
    value = data.get(key)
    if not isinstance(value, str) or not 1 <= len(value.strip()) <= 150:
        raise ValueError("Check " + key)
    return value.strip()


class Shop(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root / "public"), **kwargs)

    def reply(self, data, status=200):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def user(self):
        email, expiry = sessions.get(self.headers.get("Authorization"), ("", 0))
        return email if expiry > time.time() else ""

    def do_GET(self):
        if self.path == "/api/stock":
            with connect() as db:
                return self.reply(dict(db.execute("SELECT * FROM stock")))
        if self.path == "/index.htm":
            self.path = "/"
        super().do_GET()

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            if (
                not 0 < length < 20000
                or self.headers.get_content_type() != "application/json"
            ):
                raise ValueError("Invalid request")
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError("Invalid request")
            with connect() as db:
                result = self.process(db, data)
            self.reply(result)
        except sqlite3.IntegrityError:
            self.reply({"error": "Email already registered"}, 409)
        except ValueError as error:
            self.reply({"error": str(error)}, 400)

    def process(self, db, data):
        user = self.user()
        if self.path == "/api/logout":
            sessions.pop(self.headers.get("Authorization"), None)
            return {}
        if self.path in ["/api/login", "/api/register"]:
            email = field(data, "email").lower()
            password = field(data, "password")
            if (
                not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email)
                or len(password) < 8
            ):
                raise ValueError(
                    "Enter a valid email and at least 8 password characters"
                )
            row = db.execute(
                "SELECT password_hash FROM users WHERE email=?", (email,)
            ).fetchone()
            registering = self.path.endswith("register")
            if not registering and row and "$" in row[0]:
                old_salt, old_hash = row[0].split("$", 1)
                old = hashlib.pbkdf2_hmac(
                    "sha256", password.encode(), old_salt.encode(), 120000
                ).hex()
                if not secrets.compare_digest(old, old_hash):
                    raise ValueError("Incorrect email or password")
                salt = secrets.token_hex(16)
                upgraded = (
                    salt
                    + ":"
                    + hashlib.pbkdf2_hmac(
                        "sha256", password.encode(), salt.encode(), 600000
                    ).hex()
                )
                db.execute(
                    "UPDATE users SET password_hash=? WHERE email=?", (upgraded, email)
                )
                row = (upgraded,)
            salt = (
                secrets.token_hex(16)
                if registering or not row
                else row[0].split(":")[0]
            )
            digest = (
                salt
                + ":"
                + hashlib.pbkdf2_hmac(
                    "sha256", password.encode(), salt.encode(), 600000
                ).hex()
            )
            if registering:
                db.execute(
                    "INSERT INTO users(name,email,password_hash) VALUES(?,?,?)",
                    (field(data, "name"), email, digest),
                )
            elif not row or not secrets.compare_digest(row[0], digest):
                raise ValueError("Incorrect email or password")
            token = secrets.token_urlsafe()
            sessions[token] = (email, time.time() + 86400)
            return dict(token=token)
        if self.path == "/api/history":
            if not user:
                raise ValueError("Please sign in")
            return dict(
                email=user,
                orders=list(
                    db.execute(
                        "SELECT ref,total,status,created FROM purchases WHERE customer=? ORDER BY created DESC",
                        (user,),
                    )
                ),
            )
        if self.path == "/api/track":
            row = db.execute(
                "SELECT status,total FROM purchases WHERE ref=?", (field(data, "ref"),)
            ).fetchone()
            if not row:
                raise ValueError("Order not found")
            return dict(status=row[0], total=row[1])
        if self.path != "/api/orders":
            raise ValueError("Unknown route")
        delivery = {k: field(data, k) for k in ("name", "phone", "address")}
        if not re.fullmatch(r"\+?\d{7,15}", delivery["phone"]):
            raise ValueError("Use 7–15 digits for your phone number")
        items = data.get("items")
        if not isinstance(items, dict) or not items:
            raise ValueError("Empty bag")
        total = 0
        for sku, qty in items.items():
            if type(qty) != int or not 1 <= qty <= 10:
                raise ValueError("Invalid quantity")
            if not db.execute(
                "UPDATE stock SET qty=qty-? WHERE sku=? AND qty>=?", (qty, sku, qty)
            ).rowcount:
                raise ValueError("Stock changed. Check your bag and sizes.")
            total += prices[sku.split("-")[0]] * qty
        total += 0 if total >= 10000 else 300
        if data.get("total") != total:
            raise ValueError("Prices changed. Refresh to continue.")
        ref = secrets.token_hex(8).upper()
        db.execute(
            "INSERT INTO purchases(ref,customer,delivery,items,total) VALUES(?,?,?,?,?)",
            (ref, user, json.dumps(delivery), json.dumps(items), total),
        )
        return dict(ref=ref, total=total)


if __name__ == "__main__":
    initialize()
    ThreadingHTTPServer(("0.0.0.0", 8000), Shop).serve_forever()
