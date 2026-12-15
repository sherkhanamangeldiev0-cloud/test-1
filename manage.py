"""Local fulfillment console. Run only on a trusted machine."""

import argparse
import server

parser = argparse.ArgumentParser()
parser.add_argument("ref", nargs="?")
parser.add_argument(
    "status",
    nargs="?",
    choices=[
        "Received",
        "Packing",
        "Out for delivery",
        "Delivered",
        "Cancelled",
        "Returned",
    ],
)
args = parser.parse_args()
server.initialize()
with server.connect() as db:
    db.execute("BEGIN IMMEDIATE")
    if args.ref:
        order = db.execute(
            "SELECT items,status FROM purchases WHERE ref=?", (args.ref,)
        ).fetchone()
        if not order:
            raise SystemExit("No matching order")
        if args.status:
            if order[1] in ("Cancelled", "Returned") or (order[1] == "Delivered") != (
                args.status == "Returned"
            ):
                raise SystemExit("Invalid transition")
            if args.status in ("Cancelled", "Returned"):
                for sku, qty in server.json.loads(order[0]).items():
                    db.execute("UPDATE stock SET qty=qty+? WHERE sku=?", (qty, sku))
            db.execute(
                "UPDATE purchases SET status=? WHERE ref=?", (args.status, args.ref)
            )
        print(db.execute("SELECT * FROM purchases WHERE ref=?", (args.ref,)).fetchone())
    else:
        for row in db.execute(
            "SELECT ref,created,status,total FROM purchases ORDER BY created DESC"
        ):
            print(*row)
