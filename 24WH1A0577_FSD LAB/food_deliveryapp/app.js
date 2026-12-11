const express = require('express');
const path = require('node:path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const menu = [
    { id: 'paneer-bowl', name: 'Paneer Tikka Bowl', category: 'Bowls', price: 249 },
    { id: 'garden-salad', name: 'Garden Crunch Salad', category: 'Bowls', price: 189 },
    { id: 'masala-burger', name: 'Masala Veggie Burger', category: 'Burgers', price: 179 },
    { id: 'chicken-burger', name: 'Crispy Chicken Burger', category: 'Burgers', price: 229 },
    { id: 'margherita', name: 'Classic Margherita', category: 'Pizza', price: 299 },
    { id: 'corn-pizza', name: 'Roasted Corn Pizza', category: 'Pizza', price: 329 },
    { id: 'brownie', name: 'Warm Chocolate Brownie', category: 'Desserts', price: 129 },
    { id: 'mango-lassi', name: 'Mango Lassi', category: 'Drinks', price: 99 }
];

const orders = new Map();
let nextOrderId = 1;

function createBill(items) {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.05);
    const deliveryFee = subtotal >= 499 ? 0 : 39;

    return {
        subtotal,
        tax,
        deliveryFee,
        total: subtotal + tax + deliveryFee
    };
}

app.get('/api', (req, res) => {
    res.json({
        message: 'Food Delivery API is running',
        endpoints: {
            menu: 'GET /menu',
            createOrder: 'POST /orders',
            order: 'GET /orders/:orderId',
            bill: 'GET /orders/:orderId/bill'
        }
    });
});

app.get('/menu', (req, res) => {
    res.status(200).json(menu);
});

app.post('/orders', (req, res) => {
    const requestedItems = req.body && req.body.items;
    const requestedCustomer = req.body && req.body.customer;

    if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
        return res.status(400).json({
            message: 'Please provide at least one menu item in items'
        });
    }

    let customer;
    if (requestedCustomer !== undefined) {
        const name = typeof requestedCustomer?.name === 'string' ? requestedCustomer.name.trim() : '';
        const phone = typeof requestedCustomer?.phone === 'string' ? requestedCustomer.phone.trim() : '';
        const address = typeof requestedCustomer?.address === 'string' ? requestedCustomer.address.trim() : '';

        if (!name || !phone || !address || name.length > 80 || phone.length > 30 || address.length > 250) {
            return res.status(400).json({
                message: 'Customer details must include a name, phone number, and delivery address'
            });
        }

        customer = { name, phone, address };
    }

    const orderItems = [];

    for (const requestedItem of requestedItems) {
        if (
            !requestedItem ||
            typeof requestedItem.menuItemId !== 'string' ||
            !Number.isInteger(requestedItem.quantity) ||
            requestedItem.quantity < 1
        ) {
            return res.status(400).json({
                message: 'Each item must have a menuItemId and a positive whole-number quantity'
            });
        }

        const menuItem = menu.find((item) => item.id === requestedItem.menuItemId);
        if (!menuItem) {
            return res.status(400).json({
                message: `Menu item not found: ${requestedItem.menuItemId}`
            });
        }

        const existingItem = orderItems.find((item) => item.menuItemId === menuItem.id);
        if (existingItem) {
            existingItem.quantity += requestedItem.quantity;
        } else {
            orderItems.push({
                menuItemId: menuItem.id,
                name: menuItem.name,
                price: menuItem.price,
                quantity: requestedItem.quantity
            });
        }
    }

    const orderId = String(nextOrderId++);
    const order = {
        id: orderId,
        ...(customer ? { customer } : {}),
        items: orderItems,
        bill: createBill(orderItems),
        createdAt: new Date().toISOString()
    };
    orders.set(orderId, order);

    res.status(201).json({
        message: 'Order created successfully',
        order
    });
});

app.get('/orders/:orderId', (req, res) => {
    const order = orders.get(req.params.orderId);

    if (!order) {
        return res.status(404).json({
            message: 'Order not found'
        });
    }

    res.status(200).json(order);
});

app.get('/orders/:orderId/bill', (req, res) => {
    const order = orders.get(req.params.orderId);

    if (!order) {
        return res.status(404).json({
            message: 'Order not found'
        });
    }

    res.status(200).json({
        orderId: order.id,
        items: order.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.price,
            lineTotal: item.price * item.quantity
        })),
        ...order.bill
    });
});

if (require.main === module) {
    const port = process.env.PORT || 3003;
    app.listen(port, () => {
        console.log(`Food Delivery API is running at http://localhost:${port}`);
    });
}

module.exports = app;
