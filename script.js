const products = [
  {
    id: 1,
    sku: "VS-01",
    name: "AeroStudio ANC Pro",
    category: "audio",
    tag: "AUDIO",
    price: 249.00,
    desc: "Over-ear active noise-canceling headphones with custom 40mm beryllium drivers and CNC aluminum yokes.",
    specs: ["45h Battery", "USB-C Lossless", "Bluetooth 5.4"],
    fullSpec: "Frequency Response: 10Hz–40kHz | Weight: 265g | Multipoint Pairing (3 Devices)"
  },
  {
    id: 2,
    name: "KeyCraft 75% Aluminum",
    sku: "VS-02",
    category: "keyboards",
    tag: "KEYBOARDS",
    price: 179.00,
    desc: "Gasket-mounted 75% mechanical keyboard milled from solid 6063 aluminum with tactile switches.",
    specs: ["Hot-Swappable", "QMK / VIA", "PBT Keycaps"],
    fullSpec: "Polling Rate: 1000Hz Wired / 2.4GHz | Acoustic Poron Foam | South-Facing LEDs"
  },
  {
    id: 3,
    sku: "VS-03",
    name: "VoltDock 140W GaN Hub",
    category: "power",
    tag: "POWER",
    price: 89.00,
    desc: "Compact desktop charging block with four USB-C PD 3.1 ports and braided AC power cord.",
    specs: ["140W Max Output", "4x USB-C", "GaN III Thermal"],
    fullSpec: "Input: 100–240V Worldwide | Single Port Max: 140W | Active Temp Monitoring"
  },
  {
    id: 4,
    sku: "VS-04",
    name: "PulseBuds Reference",
    category: "audio",
    tag: "AUDIO",
    price: 149.00,
    desc: "Low-latency wireless studio earphones with anodized charging case and custom EQ profiles.",
    specs: ["aptX Lossless", "IPX5 Rated", "32h Total"],
    fullSpec: "Drivers: 11mm Dynamic | Latency: 28ms Gaming/Studio Mode | Qi Wireless Case"
  },
  {
    id: 5,
    sku: "VS-05",
    name: "TypeZero Low-Profile 65",
    category: "keyboards",
    tag: "KEYBOARDS",
    price: 135.00,
    desc: "Ultra-thin 16mm wireless mechanical keyboard engineered for minimalist travel and desk setups.",
    specs: ["16mm Thin", "3-Device BT", "Mac / Win"],
    fullSpec: "Switches: Low-Profile Tactile Brown | Battery: 4 Weeks | Anodized Slate Finish"
  },
  {
    id: 6,
    sku: "VS-06",
    name: "MagStand 3-in-1 Totem",
    category: "power",
    tag: "POWER",
    price: 75.00,
    desc: "Weighted solid-steel magnetic charging stand for phone, smartwatch, and wireless earbuds.",
    specs: ["Qi2 15W Fast", "Weighted Base", "Adjustable Tilt"],
    fullSpec: "Weight: 620g Anti-Slip Steel | Includes 35W USB-C Adapter & 1.5m Braided Cable"
  }
];

let cart = [];
let activeCategory = "all";
let searchQuery = "";

const gearGrid = document.getElementById("gear-grid");
const filterBtns = document.querySelectorAll(".tab-btn");
const searchInput = document.getElementById("search-input");
const cartDrawer = document.getElementById("cart-drawer");
const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const toast = document.getElementById("toast");

// Modal Elements
const quickModal = document.getElementById("quick-modal");
const modalTag = document.getElementById("modal-tag");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const modalSpecs = document.getElementById("modal-specs");
const modalPrice = document.getElementById("modal-price");
const modalAddBtn = document.getElementById("modal-add-btn");

// Render Filtered & Searched Products
function renderProducts() {
  const filtered = products.filter(item => {
    const matchesCat = activeCategory === "all" || item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery) ||
      item.desc.toLowerCase().includes(searchQuery) ||
      item.specs.some(s => s.toLowerCase().includes(searchQuery));
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    gearGrid.innerHTML = `<p class="empty-state">No hardware matches "${searchQuery}".</p>`;
    return;
  }

  gearGrid.innerHTML = filtered.map(item => `
    <div class="product-card">
      <div>
        <div class="card-top-meta">
          <span class="card-kicker">${item.tag}</span>
          <span class="card-sku">${item.sku}</span>
        </div>
        <h3>${item.name}</h3>
        <p class="product-desc">${item.desc}</p>
        <div class="spec-pills">
          ${item.specs.map(s => `<span class="spec-pill">${s}</span>`).join("")}
        </div>
      </div>
      <div class="card-actions">
        <span class="card-price">$${item.price.toFixed(2)}</span>
        <div class="card-btn-group">
          <button class="btn btn-outline btn-sm" onclick="openQuickView(${item.id})">Specs</button>
          <button class="btn btn-dark btn-sm" onclick="addToCart(${item.id})">+ Add</button>
        </div>
      </div>
    </div>
  `).join("");
}

// Category Tabs
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderProducts();
  });
});

// Live Search Input
searchInput.addEventListener("input", e => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderProducts();
});

// Quick-View Specs Modal
function openQuickView(id) {
  const item = products.find(p => p.id === id);
  if (!item) return;

  modalTag.textContent = `${item.tag} // ${item.sku}`;
  modalTitle.textContent = item.name;
  modalDesc.textContent = item.desc;
  modalSpecs.textContent = item.fullSpec;
  modalPrice.textContent = `$${item.price.toFixed(2)}`;
  modalAddBtn.onclick = () => {
    addToCart(item.id);
    quickModal.classList.add("hidden");
  };

  quickModal.classList.remove("hidden");
}

document.getElementById("close-modal-btn").addEventListener("click", () => {
  quickModal.classList.add("hidden");
});

quickModal.addEventListener("click", e => {
  if (e.target === quickModal) quickModal.classList.add("hidden");
});

// Cart Logic
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
  showToast(`${product.name} added to bag`);
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(c => c.id !== id);
  }
  updateCartUI();
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalSum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalCount;
  cartTotal.textContent = `$${totalSum.toFixed(2)}`;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p class="empty-state">Your bag is currently empty.</p>`;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-row">
      <div>
        <div class="cart-row-name">${item.name}</div>
        <div class="cart-row-sub">$${(item.price * item.qty).toFixed(2)}</div>
      </div>
      <div class="qty-box">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)" aria-label="Decrease">&minus;</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)" aria-label="Increase">&plus;</button>
      </div>
    </div>
  `).join("");
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2000);
}

// Drawer Controls
document.getElementById("open-cart-btn").addEventListener("click", () => {
  cartDrawer.classList.remove("hidden");
});

document.getElementById("close-cart-btn").addEventListener("click", () => {
  cartDrawer.classList.add("hidden");
});

document.getElementById("cart-backdrop").addEventListener("click", () => {
  cartDrawer.classList.add("hidden");
});

document.getElementById("checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) return;
  cart = [];
  updateCartUI();
  cartDrawer.classList.add("hidden");
  showToast("Order confirmed! Dispatching within 24 hours.");
});

// Init
renderProducts();
updateCartUI();
