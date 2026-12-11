const express = require('express');
const path = require('node:path');

const restaurant = {
  id: 'saffron-street',
  name: 'Saffron Street Kitchen',
  cuisine: 'Indian comfort food',
  rating: 4.8,
  deliveryMinutes: '25–35 min',
  deliveryFee: 2.5
};

const menu = [
  {
    id: 'paneer-tikka-bowl',
    name: 'Paneer Tikka Bowl',
    description: 'Smoky paneer, fragrant basmati, crunchy greens and mint yogurt.',
    category: 'Bowls',
    price: 12.5,
    emoji: '🍛',
    tag: 'Bestseller'
  },
  {
    id: 'butter-chicken',
    name: 'Butter Chicken',
    description: 'Slow-simmered tomato curry, cream, warming spices and basmati rice.',
    category: 'Mains',
    price: 14.5,
    emoji: '🍲',
    tag: 'Fan favorite'
  },
  {
    id: 'masala-dosa',
    name: 'Masala Dosa',
    description: 'Golden, crisp rice crepe with spiced potato and coconut chutney.',
    category: 'Mains',
    price: 11,
    emoji: '🥞',
    tag: 'Vegetarian'
  },
  {
    id: 'chicken-biryani',
    name: 'Chicken Dum Biryani',
    description: 'Aromatic layered rice, tender chicken, saffron and crispy onions.',
    category: 'Bowls',
    price: 15,
    emoji: '🍚',
    tag: 'Bestseller'
  },
  {
    id: 'samosa-duo',
    name: 'Samosa Duo',
    description: 'Flaky pastry filled with spiced potato, served with two chutneys.',
    category: 'Small plates',
    price: 6.5,
    emoji: '🥟',
    tag: 'Shareable'
  },
  {
    id: 'mango-lassi',
    name: 'Mango Lassi',
    description: 'Chilled yogurt blended with sweet mango and a hint of cardamom.',
    category: 'Drinks',
    price: 4.5,
    emoji: '🥭',
    tag: 'Cool & creamy'
  }
];

function createApp() {
  const app = express();
  const orders = new Map();

  app.use(express.json({ limit: '20kb' }));
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/api/restaurant', (req, res) => {
    res.json(restaurant);
  });

  app.get('/api/menu', (req, res) => {
    res.json(menu);
  });

  app.post('/api/orders', (req, res) => {
    const { customer, items } = req.body || {};
    const name = typeof customer?.name === 'string' ? customer.name.trim() : '';
    const phone = typeof customer?.phone === 'string' ? customer.phone.trim() : '';
    const address = typeof customer?.address === 'string' ? customer.address.trim() : '';

    if (!name || !phone || !address) {
      return res.status(400).json({
        error: 'Please provide your name, phone number, and delivery address.'
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your order must include at least one menu item.' });
    }

    const orderItems = [];
    for (const item of items) {
      const menuItem = menu.find((entry) => entry.id === item?.id);
      if (!menuItem || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        return res.status(400).json({ error: 'Your order contains an invalid menu item or quantity.' });
      }

      orderItems.push({
        id: menuItem.id,
        name: menuItem.name,
        quantity: item.quantity,
        unitPrice: menuItem.price,
        lineTotal: Number((menuItem.price * item.quantity).toFixed(2))
      });
    }

    const subtotal = Number(orderItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
    const total = Number((subtotal + restaurant.deliveryFee).toFixed(2));
    const order = {
      id: `SS-${Date.now().toString(36).toUpperCase()}`,
      restaurant: restaurant.name,
      customer: { name, phone, address },
      items: orderItems,
      subtotal,
      deliveryFee: restaurant.deliveryFee,
      total,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    orders.set(order.id, order);
    return res.status(201).json({ message: 'Your order has been placed!', order });
  });

  app.get('/api/orders/:id', (req, res) => {
    const order = orders.get(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    return res.json(order);
  });

  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Request body must contain valid JSON.' });
    }
    return next(err);
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => {
    console.log(`Food delivery app is running at http://localhost:${port}`);
  });
}

module.exports = { createApp };
