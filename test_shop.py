import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import server


class ShopTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = Path(tmp.name) / "test.db"
        connect = patch.object(server, "connect", lambda: server.sqlite3.connect(path))
        connect.start()
        self.addCleanup(connect.stop)
        server.initialize()
        self.shop = object.__new__(server.Shop)
        self.shop.headers = {}
        self.order = dict(
            name="Demo",
            address="Test",
            phone="123456789",
            items={"11-38": 1},
            total=7200,
        )

    def post(self, path, **data):
        self.shop.path = "/api/" + path
        with server.connect() as db:
            return self.shop.process(db, data)

    def test_inventory_and_totals(self):
        for changes in [
            dict(total=1),
            dict(items={"11-38": 1, "7-99": 1}),
            dict(items={"11-38": -1}),
        ]:
            with self.assertRaises(ValueError):
                self.post("orders", **(self.order | changes))
        purchase = self.post(
            "orders", **(self.order | dict(items={"11-38": 5}, total=34500))
        )
        self.assertEqual(self.post("track", ref=purchase["ref"])["total"], 34500)
        with self.assertRaises(ValueError):
            self.post("orders", **self.order)

    def test_account(self):
        credentials = dict(
            name="Demo", email="test@example.org", password="password123"
        )
        self.post("register", **credentials)
        self.shop.headers = {
            "Authorization": self.post("login", **credentials)["token"]
        }
        ref = self.post("orders", **self.order)["ref"]
        self.assertEqual(self.post("history")["orders"][0][0], ref)
        self.post("logout")
        with self.assertRaises(ValueError):
            self.post("history")


if __name__ == "__main__":
    unittest.main()
