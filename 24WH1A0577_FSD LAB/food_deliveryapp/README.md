# Gather & Grain Food Delivery

A responsive food-ordering website for Gather & Grain, backed by an in-memory Express API.

## Run locally

From this directory:

```bash
npm install
npm start
```

The website opens at `http://localhost:3003`. Set `PORT` to use another port. Orders are kept in memory while the server is running.

## HTTP endpoints

- `GET /` — food ordering website
- `GET /api` — API status and endpoint list
- `GET /menu` — available menu items
- `POST /orders` — place an order with `{ "customer": { "name": "...", "phone": "...", "address": "..." }, "items": [{ "menuItemId": "paneer-bowl", "quantity": 1 }] }`. Customer details are optional for API clients.
- `GET /orders/:orderId` — retrieve an order placed during this server session
- `GET /orders/:orderId/bill` — retrieve the itemized bill

The server validates menu item IDs, quantities, and optional delivery details, and calculates tax and delivery fees from its own menu data.

Run the application tests with `npm test`.

The earlier demo website can still be started separately with `node server.js` on port 3000.
