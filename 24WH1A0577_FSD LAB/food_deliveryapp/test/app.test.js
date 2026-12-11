const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../app');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test('root serves the food ordering website', async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(html, /Gather & Grain/);
});

test('menu endpoint returns available dishes', async () => {
  const response = await fetch(`${baseUrl}/menu`);
  const menu = await response.json();

  assert.equal(response.status, 200);
  assert.equal(menu.length, 8);
  assert.ok(menu.some((item) => item.id === 'paneer-bowl'));
});

test('checkout stores delivery details and calculates the bill', async () => {
  const response = await fetch(`${baseUrl}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer: { name: 'Sam', phone: '555-0123', address: '12 Main Street' },
      items: [
        { menuItemId: 'paneer-bowl', quantity: 2 },
        { menuItemId: 'mango-lassi', quantity: 1 }
      ]
    })
  });
  const result = await response.json();

  assert.equal(response.status, 201);
  assert.deepEqual(result.order.customer, {
    name: 'Sam',
    phone: '555-0123',
    address: '12 Main Street'
  });
  assert.deepEqual(result.order.bill, {
    subtotal: 597,
    tax: 30,
    deliveryFee: 0,
    total: 627
  });
});

test('invalid optional customer details are rejected', async () => {
  const response = await fetch(`${baseUrl}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer: { name: 'Sam', phone: '', address: '12 Main Street' },
      items: [{ menuItemId: 'paneer-bowl', quantity: 1 }]
    })
  });

  assert.equal(response.status, 400);
});
