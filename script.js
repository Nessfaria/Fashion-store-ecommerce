// 1. Load saved bag items from localStorage
let bagItems = JSON.parse(localStorage.getItem("izieBagItems")) || [];
bagItems = bagItems.map((item) => ({
  name: item.name,
  price: Number(item.price) || 0,
  quantity: item.quantity || 1,
}));

// 2. Default products with categories and active filter state
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Linen Midi Dress",
    price: 89.99,
    category: "clothing",
    image: "https://via.placeholder.com/300x400",
  },
  {
    id: 2,
    name: "Knit Modal Top",
    price: 59.9,
    category: "clothing",
    image: "https://via.placeholder.com/300x400",
  },
  {
    id: 3,
    name: "Gold Hoop Earrings",
    price: 29.9,
    category: "accessories",
    image: "https://via.placeholder.com/300x400",
  },
  {
    id: 4,
    name: "Satin Scarf",
    price: 24.9,
    category: "sale",
    image: "https://via.placeholder.com/300x400",
  },
];

let activeCategory = "all";
let searchQuery="";
let sortOption="default";
let products = (JSON.parse(localStorage.getItem("izieProducts")) || DEFAULT_PRODUCTS).map(
  (item, index) => ({
    ...item,
    category: item.category || DEFAULT_PRODUCTS[index % DEFAULT_PRODUCTS.length].category,
  })
);

// 3. DOM Elements
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const bagCounter = document.querySelector(".bag-button");
const bagDrawer = document.querySelector("#bag-drawer");
const bagOverlay = document.querySelector("#bag-overlay");
const closeBagBtn = document.querySelector("#close-bag-btn");
const bagItemsContainer = document.querySelector("#bag-items");
const bagTotalPriceEl = document.querySelector("#bag-total-price");
const clearBagBtn = document.querySelector("#clear-bag-btn");

const checkoutBtn = document.querySelector("#checkout-btn");
const checkoutModal = document.querySelector("#checkout-modal");
const closeCheckoutBtn = document.querySelector("#close-checkout-btn");
const checkoutTotalText = document.querySelector("#checkout-total-text");
const checkoutForm = document.querySelector("#checkout-form");
const orderConfirmation = document.querySelector("#order-confirmation");

const productGrid = document.querySelector("#product-grid");
const adminToggleBtn = document.querySelector("#admin-toggle-btn");
const adminPanel = document.querySelector("#admin-panel");
const adminProductList = document.querySelector("#admin-product-list");
const resetProductsBtn = document.querySelector("#reset-products-btn");
const filterLinks = document.querySelectorAll(".navbar a[data-filter]");

// 4. Helper functions
function getTotalQuantity() {
  return bagItems.reduce((sum, item) => sum + item.quantity, 0);
}

function getBagTotal() {
  return bagItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateBagUI() {
  if (bagCounter) {
    bagCounter.textContent = `bag (${getTotalQuantity()})`;
  }
}

function saveBagState() {
  localStorage.setItem("izieBagItems", JSON.stringify(bagItems));
  localStorage.setItem("izieBagCount", getTotalQuantity());
  updateBagUI();
}

function saveProducts() {
  localStorage.setItem("izieProducts", JSON.stringify(products));
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

// Open checkout modal and reset form/confirmation state
function openCheckoutModal() {
  if (!checkoutModal) return;

  if (bagItems.length === 0) {
    alert("Your bag is empty. Add items before checking out.");
    return;
  }

  if (checkoutTotalText) {
    checkoutTotalText.textContent = `Total to pay (simulated): ${formatPrice(getBagTotal())}`;
  }

  if (checkoutForm) {
    checkoutForm.reset();
    checkoutForm.removeAttribute("hidden");
  }

  if (orderConfirmation) {
    orderConfirmation.setAttribute("hidden", "");
    orderConfirmation.textContent = "";
  }

  checkoutModal.removeAttribute("hidden");
}

// Close checkout modal
function closeCheckoutModal() {
  if (!checkoutModal) return;
  checkoutModal.setAttribute("hidden", "");
}

// 5. Bag drawer open/close
function openBagDrawer() {
  if (bagDrawer && bagOverlay) {
    bagDrawer.classList.add("open");
    bagOverlay.classList.add("open");
    bagDrawer.setAttribute("aria-hidden", "false");
  }
}

function closeBagDrawer() {
  if (bagDrawer && bagOverlay) {
    bagDrawer.classList.remove("open");
    bagOverlay.classList.remove("open");
    bagDrawer.setAttribute("aria-hidden", "true");
  }
}

// 6. Render bag items and quantity controls
function renderBagDrawer() {
  if (!bagItemsContainer || !bagTotalPriceEl) return;

  if (bagItems.length === 0) {
    bagItemsContainer.innerHTML = '<p class="empty-bag-msg">Your bag is empty.</p>';
    bagTotalPriceEl.textContent = formatPrice(0);
    return;
  }

  bagItemsContainer.innerHTML = "";
  let total = 0;

  bagItems.forEach((item, index) => {
    const itemSubtotal = item.price * item.quantity;
    total += itemSubtotal;

    const itemRow = document.createElement("div");
    itemRow.classList.add("bag-item");

    const info = document.createElement("div");
    const title = document.createElement("p");
    title.textContent = item.name;
    const price = document.createElement("span");
    price.textContent = `${formatPrice(item.price)} each`;
    info.append(title, price);

    const controls = document.createElement("div");
    controls.classList.add("qty-controls");

    const decreaseBtn = document.createElement("button");
    decreaseBtn.type = "button";
    decreaseBtn.classList.add("qty-btn");
    decreaseBtn.textContent = "-";
    decreaseBtn.addEventListener("click", () => {
      if (item.quantity > 1) {
        item.quantity -= 1;
      } else {
        bagItems.splice(index, 1);
      }
      saveBagState();
      renderBagDrawer();
    });

    const qtyText = document.createElement("span");
    qtyText.textContent = item.quantity;

    const increaseBtn = document.createElement("button");
    increaseBtn.type = "button";
    increaseBtn.classList.add("qty-btn");
    increaseBtn.textContent = "+";
    increaseBtn.addEventListener("click", () => {
      item.quantity += 1;
      saveBagState();
      renderBagDrawer();
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.classList.add("remove-item-btn");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      bagItems.splice(index, 1);
      saveBagState();
      renderBagDrawer();
    });

    controls.append(decreaseBtn, qtyText, increaseBtn, removeBtn);
    itemRow.append(info, controls);
    bagItemsContainer.appendChild(itemRow);
  });

  bagTotalPriceEl.textContent = formatPrice(total);
}

// 7. Render filtered product cards in #product-grid
function renderProducts() {
  if (!productGrid) return;
  productGrid.innerHTML = "";

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  const visibleProducts = [...filteredProducts];

  if (sortOption === "price-asc") {
    visibleProducts.sort((a, b) => a.price - b.price);
  } else if (sortOption === "price-desc") {
    visibleProducts.sort((a, b) => b.price - a.price);
  } else if (sortOption === "name-asc") {
    visibleProducts.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (visibleProducts.length === 0) {
    const emptyWrapper = document.createElement("div");
    emptyWrapper.classList.add("empty-filter-state");

    const emptyMsg = document.createElement("p");
    emptyMsg.classList.add("empty-filter-msg");
    emptyMsg.textContent = "no matching pieces found.";

    const ClearFiltersBtn = document.createElement("button");
    ClearFilterBtn.type = "button";
    ClearFilterbtn.classList.add("clear-filters-btn");
    ClearFilterBtn.textcontent = "Clear filters";

    ClearFilterBtn.addEventListener("click", () => {
      activeCategory = "all";
      searchQuery = "";
      sortOption = "default";

      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "default";

      filterLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.filter === "all");
      });

      renderProducts()
    });

    emptyWrapper.append(emptyMsg, clearFilterBtn);
    productGrid.appendChild(emptyWrapper);
    return;

  }
    

  visibleProducts.forEach((product) => {
    const installmentValue = (product.price / 3).toFixed(2);

    const card = document.createElement("article");
    card.classList.add("product-card");

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;

    const title = document.createElement("h3");
    title.textContent = product.name;

    const priceEl = document.createElement("p");
    priceEl.classList.add("price");
    priceEl.textContent = formatPrice(product.price);

    const installmentEl = document.createElement("p");
    installmentEl.classList.add("installment");
    installmentEl.textContent = `or 3x of $${installmentValue}`;

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.classList.add("add-to-bag-btn");
    addBtn.textContent = "Add to Bag";

    addBtn.addEventListener("click", () => {
      const existingItem = bagItems.find((item) => item.name === product.name);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        bagItems.push({ name: product.name, price: product.price, quantity: 1 });
      }
      saveBagState();
      renderBagDrawer();

      const originalText = addBtn.textContent;
      addBtn.textContent = "Added!";
      setTimeout(() => {
        addBtn.textContent = originalText;
      }, 1000);
    });

    card.append(img, title, priceEl, installmentEl, addBtn);
    productGrid.appendChild(card);
  });
}
// 8. Render Admin Panel rows to edit name and price
function renderAdminPanel() {
  if (!adminProductList) return;
  adminProductList.innerHTML = "";

  products.forEach((product) => {
    const row = document.createElement("div");
    row.classList.add("admin-product-row");

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.value = product.name;
    nameInput.setAttribute("aria-label", "Product name");

    const priceInput = document.createElement("input");
    priceInput.type = "number";
    priceInput.step = "0.01";
    priceInput.min = "0";
    priceInput.value = product.price;
    priceInput.setAttribute("aria-label", "Product price");

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.classList.add("save-product-btn");
    saveBtn.textContent = "Save";

    saveBtn.addEventListener("click", () => {
      const updatedName = nameInput.value.trim();
      const updatedPrice = parseFloat(priceInput.value);

      if (!updatedName || Number.isNaN(updatedPrice) || updatedPrice < 0) {
        alert("Please enter a valid name and price.");
        return;
      }

      product.name = updatedName;
      product.price = Number(updatedPrice.toFixed(2));

      saveProducts();
      renderProducts();
      renderAdminPanel();
    });

    row.append(nameInput, priceInput, saveBtn);
    adminProductList.appendChild(row);
  });
}

// 9. Events
if (searchInput) {
  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    renderProducts();
  });
}

if (sortSelect) {
  sortSelect.addEventListener("change", (event) => {
    sortOption = event.target.value;
    renderProducts();
  });
}

if (bagCounter) {
  bagCounter.addEventListener("click", () => {
    renderBagDrawer();
    openBagDrawer();
  });
}

if (closeBagBtn) {
  closeBagBtn.addEventListener("click", closeBagDrawer);
}

if (bagOverlay) {
  bagOverlay.addEventListener("click", closeBagDrawer);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeBagDrawer();
    closeCheckoutModal();
  }
});

if (clearBagBtn) {
  clearBagBtn.addEventListener("click", () => {
    if (bagItems.length > 0) {
      const confirmClear = confirm("Do you want to empty your bag?");
      if (confirmClear) {
        bagItems = [];
        saveBagState();
        renderBagDrawer();
      }
    }
  });
}

// Open checkout modal from bag drawer
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    checkoutBtn.blur();
    closeBagDrawer();
    openCheckoutModal();
  });
}

// Close checkout modal via X button
if (closeCheckoutBtn) {
  closeCheckoutBtn.addEventListener("click", closeCheckoutModal);
}

// Close checkout modal when clicking outside the box
if (checkoutModal) {
  checkoutModal.addEventListener("click", (event) => {
    if (event.target === checkoutModal) {
      closeCheckoutModal();
    }
  });
}

// Handle simulated checkout submission and clear bag
if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = document.querySelector("#customer-name");
    const customerName = nameInput ? nameInput.value.trim() : "Customer";

    // Clear bag and persist empty state in localStorage
    bagItems = [];
    saveBagState();
    renderBagDrawer();

    checkoutForm.setAttribute("hidden", "");

    if (orderConfirmation) {
      orderConfirmation.innerHTML = `
        <strong>Order confirmed!</strong>
        <p>Thank you, ${customerName}. This is a simulated checkout for Izie Closet and your bag is now empty.</p>
      `;
      orderConfirmation.removeAttribute("hidden");
    }
  });
}

if (adminToggleBtn && adminPanel) {
  adminToggleBtn.addEventListener("click", () => {
    const isHidden = adminPanel.hasAttribute("hidden");
    if (isHidden) {
      adminPanel.removeAttribute("hidden");
      renderAdminPanel();
    } else {
      adminPanel.setAttribute("hidden", "");
    }
  });
}

if (resetProductsBtn) {
  resetProductsBtn.addEventListener("click", () => {
    products = DEFAULT_PRODUCTS.map((item) => ({ ...item }));
    saveProducts();
    renderProducts();
    renderAdminPanel();
  });
}

filterLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    activeCategory = link.dataset.filter;

    filterLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");

    renderProducts();
  });
});

// 10. Initial render
renderProducts();
updateBagUI();
renderBagDrawer();