const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

const dishDetails = {
  'paneer-bowl': {
    description: 'Smoky paneer, fragrant rice, crunchy greens and mint yogurt.',
    emoji: '✳',
    note: 'HOUSE FAVOURITE'
  },
  'garden-salad': {
    description: 'Crisp greens, garden vegetables, seeds and a bright herb dressing.',
    emoji: '❧',
    note: 'FRESH & CRISP'
  },
  'masala-burger': {
    description: 'A golden spiced veggie patty with greens and a cool mint spread.',
    emoji: '♧',
    note: 'PLANT-BASED'
  },
  'chicken-burger': {
    description: 'Crunchy chicken, soft bun, greens and our signature house sauce.',
    emoji: '✦',
    note: 'A CROWD FAVOURITE'
  },
  margherita: {
    description: 'Classic tomato, basil and a generous layer of melted cheese.',
    emoji: '✣',
    note: 'CLASSIC COMFORT'
  },
  'corn-pizza': {
    description: 'Sweet roasted corn, herbs and a crisp, golden-edged base.',
    emoji: '❋',
    note: 'MADE TO SHARE'
  },
  brownie: {
    description: 'Warm, soft-centred chocolate brownie. Best enjoyed right away.',
    emoji: '✺',
    note: 'A LITTLE TREAT'
  },
  'mango-lassi': {
    description: 'Cool mango blended with creamy yogurt and a hint of cardamom.',
    emoji: '◉',
    note: 'COOL & CREAMY'
  }
};

const menuGrid = document.querySelector('#menu-grid');
const basketLines = document.querySelector('#basket-lines');
const basketTotals = document.querySelector('#basket-totals');
const checkoutModal = document.querySelector('#checkout-modal');
const cart = new Map();
let menuItems = [];
let selectedCategory = 'All';
let toastTimer;

async function loadMenu() {
  try {
    const response = await fetch('/menu');
    if (!response.ok) throw new Error('The menu could not be loaded. Please try again.');
    menuItems = await response.json();
    renderCategories();
    renderMenu();
    renderBasket();
  } catch (error) {
    menuGrid.replaceChildren();
    const message = document.createElement('p');
    message.className = 'menu-error';
    message.setAttribute('role', 'alert');
    message.textContent = error.message;
    menuGrid.append(message);
  }
}

function renderCategories() {
  const categories = ['All', ...new Set(menuItems.map((item) => item.category))];
  const categoryList = document.querySelector('#category-list');
  categoryList.replaceChildren(...categories.map((category) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `category-button${category === selectedCategory ? ' active' : ''}`;
    button.textContent = category;
    button.setAttribute('aria-pressed', String(category === selectedCategory));
    button.addEventListener('click', () => {
      selectedCategory = category;
      renderCategories();
      renderMenu();
    });
    return button;
  }));
}

function renderMenu() {
  const visibleItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter((item) => item.category === selectedCategory);

  menuGrid.replaceChildren(...visibleItems.map((item) => {
    const details = dishDetails[item.id] || { description: 'A fresh favourite from our kitchen.', emoji: '✳', note: 'MADE FRESH' };
    const card = document.createElement('article');
    card.className = 'menu-card';

    const art = document.createElement('div');
    art.className = 'dish-art';
    art.dataset.category = item.category;
    art.setAttribute('aria-hidden', 'true');
    const artEmoji = document.createElement('span');
    artEmoji.textContent = details.emoji;
    art.append(artEmoji);

    const info = document.createElement('div');
    info.className = 'dish-info';
    const category = document.createElement('p');
    category.className = 'dish-category';
    category.textContent = details.note;
    const name = document.createElement('h3');
    name.textContent = item.name;
    const description = document.createElement('p');
    description.textContent = details.description;
    const bottom = document.createElement('div');
    bottom.className = 'dish-bottom';
    const price = document.createElement('span');
    price.className = 'dish-price';
    price.textContent = currency.format(item.price);
    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'add-button';
    addButton.textContent = '+';
    addButton.setAttribute('aria-label', `Add ${item.name} to your basket`);
    addButton.addEventListener('click', () => updateQuantity(item.id, 1));
    bottom.append(price, addButton);
    info.append(category, name, description, bottom);
    card.append(art, info);
    return card;
  }));
}

function updateQuantity(id, amount) {
  const quantity = (cart.get(id) || 0) + amount;
  if (quantity <= 0) cart.delete(id);
  else if (quantity <= 20) cart.set(id, quantity);
  else showToast('You can add up to 20 of each dish.');
  renderBasket();
}

function renderBasket() {
  const entries = [...cart.entries()];
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  document.querySelector('#cart-count').textContent = itemCount;
  document.querySelector('#cart-count').setAttribute('aria-label', `${itemCount} items`);
  document.querySelector('#basket-item-count').textContent = itemCount ? `(${itemCount})` : '';
  basketTotals.hidden = entries.length === 0;

  if (!entries.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-basket';
    empty.innerHTML = '<span class="empty-bowl" aria-hidden="true">🥬</span><p>Your basket is taking a breather.</p><small>Add a dish to get things going.</small>';
    basketLines.replaceChildren(empty);
    return;
  }

  const subtotal = entries.reduce((sum, [id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    return sum + item.price * quantity;
  }, 0);
  const tax = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal >= 499 ? 0 : 39;
  const total = subtotal + tax + deliveryFee;

  basketLines.replaceChildren(...entries.map(([id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    const row = document.createElement('div');
    row.className = 'basket-line';
    const name = document.createElement('span');
    name.className = 'basket-line-name';
    name.textContent = item.name;
    const linePrice = document.createElement('span');
    linePrice.className = 'basket-line-price';
    linePrice.textContent = currency.format(item.price * quantity);
    const controls = document.createElement('div');
    controls.className = 'basket-line-controls';
    const removeButton = createQuantityButton('−', `Remove one ${item.name}`, () => updateQuantity(id, -1));
    const count = document.createElement('span');
    count.textContent = quantity;
    const addButton = createQuantityButton('+', `Add one ${item.name}`, () => updateQuantity(id, 1));
    controls.append(removeButton, count, addButton);
    row.append(name, linePrice, controls);
    return row;
  }));

  document.querySelector('#subtotal').textContent = currency.format(subtotal);
  document.querySelector('#tax').textContent = currency.format(tax);
  document.querySelector('#delivery-fee').textContent = deliveryFee ? currency.format(deliveryFee) : 'Free';
  document.querySelector('#total').textContent = currency.format(total);
  document.querySelector('#checkout-total').textContent = currency.format(total);
}

function createQuantityButton(text, label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'qty-button';
  button.textContent = text;
  button.setAttribute('aria-label', label);
  button.addEventListener('click', onClick);
  return button;
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

document.querySelector('#cart-jump').addEventListener('click', () => {
  document.querySelector('#basket').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

document.querySelector('#checkout-button').addEventListener('click', () => {
  document.querySelector('#form-error').textContent = '';
  checkoutModal.showModal();
  document.querySelector('#customer-name').focus();
});

document.querySelector('#close-modal').addEventListener('click', () => checkoutModal.close());
document.querySelector('#done-button').addEventListener('click', () => {
  checkoutModal.close();
  cart.clear();
  renderBasket();
  document.querySelector('#checkout-form').reset();
  document.querySelector('#checkout-form').hidden = false;
  document.querySelector('#order-success').hidden = true;
});

document.querySelector('#checkout-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  const error = document.querySelector('#form-error');
  error.textContent = '';
  submitButton.disabled = true;
  submitButton.firstChild.textContent = 'Placing your order… ';

  try {
    const response = await fetch('/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: {
          name: form.elements.name.value,
          phone: form.elements.phone.value,
          address: form.elements.address.value
        },
        items: [...cart.entries()].map(([menuItemId, quantity]) => ({ menuItemId, quantity }))
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'We could not place the order. Please try again.');

    document.querySelector('#checkout-form').hidden = true;
    document.querySelector('#success-message').textContent =
      `Order #${result.order.id} is confirmed. Your total is ${currency.format(result.order.bill.total)}. We’ll bring it to ${result.order.customer.address}.`;
    document.querySelector('#order-success').hidden = false;
  } catch (requestError) {
    error.textContent = requestError.message;
  } finally {
    submitButton.disabled = false;
    submitButton.firstChild.textContent = 'Place my order ';
  }
});

loadMenu();
