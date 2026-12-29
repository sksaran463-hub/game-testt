const PRODUCTS = [
  {
    id: 1,
    name: "Wireless Noise-Canceling Headphones",
    category: "electronics",
    price: 129.99,
    icon: "🎧",
    description: "30-hour battery life with crisp studio sound and plush ear cushions."
  },
  {
    id: 2,
    name: "Minimalist Smart Watch",
    category: "electronics",
    price: 179.00,
    icon: "⌚",
    description: "Track fitness, heart rate, and notifications with a 7-day battery."
  },
  {
    id: 3,
    name: "Heavyweight Cotton Hoodie",
    category: "apparel",
    price: 64.50,
    icon: "🧥",
    description: "Relaxed-fit organic cotton fleece built for everyday layering."
  },
  {
    id: 4,
    name: "Classic Running Sneakers",
    category: "apparel",
    price: 95.00,
    icon: "👟",
    description: "Lightweight breathable mesh upper with responsive foam cushioning."
  },
  {
    id: 5,
    name: "Everyday Commuter Backpack",
    category: "accessories",
    price: 78.00,
    icon: "🎒",
    description: "Water-resistant 22L pack with a padded 16-inch laptop sleeve."
  },
  {
    id: 6,
    name: "Polarized Classic Sunglasses",
    category: "accessories",
    price: 45.00,
    icon: "🕶️",
    description: "UV400 polarized lenses in a lightweight acetate frame."
  },
  {
    id: 7,
    name: "Portable Bluetooth Speaker",
    category: "electronics",
    price: 59.99,
    icon: "🔊",
    description: "Compact IPX7 waterproof speaker with rich 360-degree audio."
  },
  {
    id: 8,
    name: "Merino Wool Crewneck Tee",
    category: "apparel",
    price: 48.00,
    icon: "👕",
    description: "Naturally temperature-regulating, soft, and odor-resistant."
  }
];

let cart = JSON.parse(localStorage.getItem("urbancart_items") || "[]");
let activeCategory = "all";
let searchQuery = "";

const productGrid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");
const toast = document.getElementById("toast");

let toastTimer;

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function saveCart() {
  localStorage.setItem("urbancart_items", JSON.stringify(cart));
}

function renderProducts() {
  const filtered = PRODUCTS.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery) ||
      product.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  productGrid.innerHTML = filtered
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-thumb" aria-hidden="true">${product.icon}</div>
        <div class="product-body">
          <span class="product-category">${product.category}</span>
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">${formatPrice(product.price)}</span>
            <button class="btn btn-primary add-btn" data-id="${product.id}">Add to Cart</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalItems;
  cartSubtotal.textContent = formatPrice(subtotal);

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="cart-empty">Your cart is empty. Add some items to get started!</p>`;
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-icon" aria-hidden="true">${item.icon}</div>
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)} each</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
          <button class="remove-btn" data-action="remove" data-id="${item.id}" aria-label="Remove item">Remove</button>
        </div>
      </div>
    `
    )
    .join("");
}

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast(`Added "${product.name}" to cart`);
}

function updateCartItem(productId, action) {
  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) return;

  if (action === "increase") {
    cart[index].qty += 1;
  } else if (action === "decrease") {
    cart[index].qty -= 1;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
  } else if (action === "remove") {
    cart.splice(index, 1);
  }

  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.remove("hidden");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.add("hidden");
  cartDrawer.setAttribute("aria-hidden", "true");
}

// Event Listeners
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  updateCartItem(Number(btn.dataset.id), btn.dataset.action);
});

categoryFilters.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  document.querySelectorAll(".filter-btn").forEach((el) => el.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.category;
  renderProducts();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderProducts();
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Your cart is empty");
    return;
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cart = [];
  saveCart();
  renderCart();
  closeCart();
  showToast(`Order placed! Total: ${formatPrice(total)}`);
});

// Initial render
renderProducts();
renderCart();
