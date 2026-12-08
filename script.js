// 1. Load saved bag count from localStorage (or default to 0)
let bagCount = Number(localStorage.getItem("izieBagCount")) || 0;

const bagCounter = document.querySelector(".bag-button");
const addButtons = document.querySelectorAll(".add-to-bag-btn");

function updateBagUI() {
  if (bagCounter) {
    bagCounter.textContent = `bag (${bagCount})`;
  }
}

updateBagUI();

// 2. Bag Drawer state, persistence, rendering, and open/close controls
const bagDrawer = document.querySelector("#bag-drawer");
const bagOverlay = document.querySelector("#bag-overlay");
const closeBagBtn = document.querySelector("#close-bag-btn");
const bagItemsContainer = document.querySelector("#bag-items");
const bagTotalPriceEl = document.querySelector("#bag-total-price");
const clearBagBtn = document.querySelector("#clear-bag-btn");

let bagItems = JSON.parse(localStorage.getItem("izieBagItems")) || [];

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

function saveBagItems() {
  localStorage.setItem("izieBagItems", JSON.stringify(bagItems));
  bagCount = bagItems.length;
  localStorage.setItem("izieBagCount", bagCount);
  updateBagUI();
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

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
    total += item.price;

    const itemRow = document.createElement("div");
    itemRow.classList.add("bag-item");

    const info = document.createElement("div");
    const title = document.createElement("p");
    title.textContent = item.name;
    const price = document.createElement("span");
    price.textContent = formatPrice(item.price);
    info.append(title, price);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.classList.add("remove-item-btn");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      bagItems.splice(index, 1);
      saveBagItems();
      renderBagDrawer();
    });

    itemRow.append(info, removeBtn);
    bagItemsContainer.appendChild(itemRow);
  });

  bagTotalPriceEl.textContent = formatPrice(total);
}

// 3. Add item details and update bag on "Add to Bag" click
addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    const titleEl = card ? card.querySelector(".product-title") : null;
    const priceEl = card ? card.querySelector(".product-price") : null;

    const name = titleEl ? titleEl.textContent.trim() : "Piece";
    const rawPrice = priceEl ? priceEl.textContent.replace(/[^0-9.]/g, "") : "0";
    const price = parseFloat(rawPrice) || 0;

    bagItems.push({ name, price });
    saveBagItems();
    renderBagDrawer();

    const originalText = button.textContent;
    button.textContent = "Added!";

    setTimeout(() => {
      button.textContent = originalText;
    }, 1000);
  });
});

// 4. Open and close Bag Drawer controls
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
  }
});

// 5. Clear bag button inside drawer
if (clearBagBtn) {
  clearBagBtn.addEventListener("click", () => {
    if (bagItems.length > 0) {
      const confirmClear = confirm("Do you want to empty your bag?");
      if (confirmClear) {
        bagItems = [];
        saveBagItems();
        renderBagDrawer();
      }
    }
  });
}

// Initial render on page load
renderBagDrawer();