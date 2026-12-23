let isSubscribed = true;

// ---------- Data ----------
const TAX_RATE = 0.055; // Wisconsin 5.5%

const FLASH_SALE_ITEM = {
  id: "flash-brazil-nuts",
  brand: "Badger Foods",
  name: "Brazil Nuts (5 lbs) — Flash Sale",
  price: 9.99,
};

const ORDERS = [
  {
    id: "0616803",
    dateISO: "2021-09-03T12:45:55.622Z",
    dateLabel: "Sep 3, 2021",
    items: [
      { brand: "Badger Foods", name: "Frozen Margherita Pizza, 10oz", qty: 1, price: 3.99 },
      { brand: "Badger Foods", name: "Madras Curry Sauce, 12.5oz", qty: 6, price: 3.69 },
      { brand: "Bucky’s Deli", name: "Meatball Banh Mi", qty: 1, price: 6.50 },
      { brand: "New Bublr", name: "Pomegranate Kombucha, 16fl oz", qty: 1, price: 3.69 },
      { brand: "New Bublr", name: "Spotted Cat Beer (6-pack)", qty: 2, price: 12.99 },
      { brand: "Bucky’s Deli", name: "Fried Cheese Curds", qty: 1, price: 4.49 },
    ],
  },
  {
    id: "9033042",
    dateISO: "2021-09-16T06:48:57.633Z",
    dateLabel: "Sep 16, 2021",
    items: [
      { brand: "Boutique de Madison", name: "High-Rise Skinny Jean (Vintage Blue)", qty: 1, price: 50.00 },
      { brand: "Boutique de Madison", name: "Lightweight French Terry Crew (Black)", qty: 1, price: 38.99 },
      { brand: "Buckylemon", name: "Performance Shorts", qty: 2, price: 29.99 },
      { brand: "Bucky Outfitters", name: "Stainless Keyring", qty: 1, price: 9.49 },
      { brand: "StudyBucky", name: "1-Subject Notebook (2-pack)", qty: 3, price: 8.95 },
      { brand: "StudyBucky", name: "Gel Pen (Medium Point, 6-pack)", qty: 2, price: 12.99 },
    ],
  },
];

const SUBSCRIPTIONS = [
  { service: "Badger Tunes", description: "Unlimited music streaming", price: 5.99 },
  { service: "BadgerFlix", description: "HD-quality video streaming", price: 12.49 },
  { service: "Badger Prime", description: "Free same-day grocery delivery", price: 9.99 },
  { service: "Bucky’s Cheese Club", description: "Monthly curated Wisconsin cheeses", price: 30.00 },
  { service: "Holy Cow", description: "$10 ice cream vouchers weekly", price: 7.99 },
];

// ---------- Helpers ----------
const formatMoney = (amount) => `$${amount.toFixed(2)}`;

// ---------- Render Orders (with real math) ----------
function renderOrders() {
  const container = document.getElementById("ordersContainer");
  if (!container) return;

  container.innerHTML = ORDERS.map((order) => {
    const subtotal = order.items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;

    const rows = order.items
      .map(
        (item) => `
        <tr>
          <td>${item.brand}</td>
          <td>${item.name}</td>
          <td class="text-end">${item.qty}</td>
          <td class="text-end">${formatMoney(item.price)}</td>
        </tr>`
      )
      .join("");

    return `
      <article class="mb-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <h3 class="h6 fw-semibold mb-0">Order #${order.id}</h3>
          <span class="fw-semibold" title="Subtotal ${formatMoney(subtotal)} + Tax ${formatMoney(tax)}">
            ${formatMoney(total)}
          </span>
        </div>
        <div class="order-meta mb-2">
          <span>Placed: <time datetime="${order.dateISO}">${order.dateLabel}</time></span>
          <span>Subtotal: ${formatMoney(subtotal)}</span>
          <span>Tax (5.5%): ${formatMoney(tax)}</span>
        </div>
        <div class="table-responsive">
          <table class="table table-sm table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Brand</th>
                <th>Product</th>
                <th class="text-end">Qty</th>
                <th class="text-end">Price</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>`;
  }).join("");
}

// ---------- Render Subscriptions ----------
function renderSubscriptions() {
  const tbody = document.getElementById("subscriptionsBody");
  const totalEl = document.getElementById("subscriptionsTotal");
  if (!tbody) return;

  tbody.innerHTML = SUBSCRIPTIONS.map(
    (sub) => `
    <tr>
      <td class="fw-medium">${sub.service}</td>
      <td class="text-secondary">${sub.description}</td>
      <td class="text-end">${formatMoney(sub.price)}</td>
    </tr>`
  ).join("");

  if (totalEl) {
    const monthlyTotal = SUBSCRIPTIONS.reduce((sum, sub) => sum + sub.price, 0);
    totalEl.textContent = `${formatMoney(monthlyTotal)}/mo`;
  }
}

// ---------- Flash Sale Countdown ----------
function startCountdown() {
  const el = document.getElementById("flashCountdown");
  if (!el) return;

  const STORAGE_KEY = "badgerShopFlashEnd";
  let endTime = Number(localStorage.getItem(STORAGE_KEY));

  // If no end time or expired, set a fresh 4-hour sale window
  if (!endTime || endTime <= Date.now()) {
    endTime = Date.now() + 4 * 60 * 60 * 1000;
    localStorage.setItem(STORAGE_KEY, String(endTime));
  }

  function tick() {
    const remaining = Math.max(0, endTime - Date.now());
    const hrs = String(Math.floor(remaining / 3600000)).padStart(2, "0");
    const mins = String(Math.floor((remaining % 3600000) / 60000)).padStart(2, "0");
    const secs = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
    el.textContent = `${hrs}:${mins}:${secs}`;

    if (remaining === 0) {
      const btn = document.getElementById("addFlashSaleBtn");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Sale Ended";
      }
      clearInterval(timer);
    }
  }

  tick();
  const timer = setInterval(tick, 1000);
}

// ---------- Shopping Cart ----------
let cart = JSON.parse(localStorage.getItem("badgerShopCart") || "[]");

function saveCart() {
  localStorage.setItem("badgerShopCart", JSON.stringify(cart));
  renderCart();
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
}

function updateCartQty(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  }
  saveCart();
}

function renderCart() {
  const countEl = document.getElementById("cartCount");
  const itemsEl = document.getElementById("cartItems");
  const subtotalEl = document.getElementById("cartSubtotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

  if (countEl) countEl.textContent = totalQty;
  if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
  if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;

  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `<p class="text-secondary small mb-0">Your cart is empty.</p>`;
    return;
  }

  itemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="d-flex justify-content-between align-items-center border rounded-3 p-2">
        <div class="pe-2">
          <div class="fw-semibold small">${item.name}</div>
          <div class="text-secondary small">${formatMoney(item.price)} each</div>
        </div>
        <div class="btn-group btn-group-sm" role="group" aria-label="Quantity controls">
          <button type="button" class="btn btn-outline-secondary" data-cart-action="dec" data-id="${item.id}">-</button>
          <span class="btn btn-light disabled">${item.qty}</span>
          <button type="button" class="btn btn-outline-secondary" data-cart-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>`
    )
    .join("");
}

// ---------- Wire up events ----------
document.addEventListener("DOMContentLoaded", () => {
  renderOrders();
  renderSubscriptions();
  renderCart();
  startCountdown();

  const addFlashBtn = document.getElementById("addFlashSaleBtn");
  if (addFlashBtn) {
    addFlashBtn.addEventListener("click", () => {
      addToCart(FLASH_SALE_ITEM);
      const drawer = bootstrap.Offcanvas.getOrCreateInstance(document.getElementById("cartDrawer"));
      drawer.show();
    });
  }

  const cartItemsEl = document.getElementById("cartItems");
  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cart-action]");
      if (!btn) return;
      const delta = btn.dataset.cartAction === "inc" ? 1 : -1;
      updateCartQty(btn.dataset.id, delta);
    });
  }

  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      cart = [];
      saveCart();
      alert("Order placed! (Portfolio demo)");
    });
  }
});


function addFamilyMember() {
  alert("Please contact us to add a new member in your Family Plan!");
}

function logout() {
  alert(
    "You have been logged out of the system. Please close out of all tabs."
  );
}

function toggleMembershipSubscription() {
  isSubscribed = !isSubscribed;
  if(isSubscribed){
    document.getElementById("membershipSubscription").innerHTML = "Subscribed"
  }else{
    document.getElementById("membershipSubscription").innerHTML = "Not Subscribed"

  }
}
