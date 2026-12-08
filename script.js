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

// 3. Add 1 item on "Add to Bag" click and save to localStorage
addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    bagCount += 1;
    localStorage.setItem("izieBagCount", bagCount);
    updateBagUI();

    const originalText = button.textContent;
    button.textContent = "Added!";

    setTimeout(() => {
      button.textContent = originalText;
    }, 1000);
  });
});

// 4. Clear the bag when clicking the header "bag (X)" button
if (bagCounter) {
  bagCounter.addEventListener("click", () => {
    if (bagCount > 0) {
      const confirmClear = confirm("Do you want to empty your bag?");
      if (confirmClear) {
        bagCount = 0;
        localStorage.removeItem("izieBagCount");
        updateBagUI();
      }
    }
  });
}