# Food Delivery API

An in-memory food ordering API built with Node.js and Express.

## Run locally

From this directory:

```bash
npm install
npm start
```

The API listens on port 3003 by default. Set `PORT` to use another port. Orders are kept in memory while the server is running.

## HTTP endpoints

- `GET /` — API status and endpoint list
- `GET /menu` — available menu items
- `POST /orders` — place an order with `{ "items": [{ "menuItemId": "paneer-bowl", "quantity": 1 }] }`
- `GET /orders/:orderId` — retrieve an order placed during this server session
- `GET /orders/:orderId/bill` — retrieve the itemized bill

The server validates menu item IDs and quantities, and calculates tax and delivery fees from its own menu data.

Run the API tests with `npm test`.

The original browser website remains available separately with `node server.js` on port 3000.
