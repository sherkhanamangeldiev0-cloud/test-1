# FUTSAL PRO

Football boot shop for Bishkek. Run with Python 3.10+ from this folder.

    python server.py

Open http://localhost:8000. The server binds to all interfaces. Only public/ is served. Use a trusted development network. Static hosting alone cannot process orders. The original project ZIP is an older snapshot.

## Completed store checklist

- [x] Responsive storefront, featured boot carousel and mobile filters
- [x] 24 catalog entries with photography, prices, sale and new arrivals
- [x] Search, price sorting and filters by surface, player, family, EU size and price
- [x] Product detail, approximate size guide and availability by size
- [x] Saved items and editable bag persisted in the browser
- [x] Registration, login, logout, guest checkout and signed-in order history
- [x] Delivery address and phone validation, shipping calculation and cash on delivery
- [x] Server-calculated totals and transactional SQLite stock updates
- [x] Confirmation code, order tracking, delivery and return information
- [x] Staff fulfillment commands with stock restoration for cancellations and returns
- [x] Backend regression tests and desktop/mobile Chromium checks

## Operations

Run `python -m unittest` for isolated database tests. Run `python manage.py` to list orders. Use `python manage.py REF` for private details or `python manage.py REF Packing` to update status. Supported values are Received, Packing, "Out for delivery", Delivered, Cancelled and Returned. Mark a return only after inspecting the shoes. Only delivered orders can be returned. Keep the database and console private.

Products come from public/catalog.json. IDs correspond to line numbers in SOURCES.txt (Nike product photos). Barlow Condensed is distributed under public/OFL.txt. On first start each size gets five units in shop.db. Edit the stock table for actual counts. SKU format is product ID followed by a hyphen and EU size. Legacy products and orders remain in separate tables. Sessions expire after 24 hours or a server restart.

## Before commercial launch

Confirm image rights, products, sizes, stock, pricing, currency, applicable taxes, delivery area, courier arrangements, returns terms and customer support details. Prices and policies are examples. Payments are cash on delivery only. Add HTTPS, production hosting, abuse controls, secure session management, backups, privacy and retention policies before accepting customer data. Python's built-in HTTP server is for development.
