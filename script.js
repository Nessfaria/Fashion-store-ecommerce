let bagCount = 0;

const bagCounter = document.querySelector(".bag-button");
const addButtons = document.querySelectorAll(".add-to-bag-btn");

addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    bagCount += 1;

    if (bagCounter) {
      bagCounter.textContent = `bag (${bagCount})`;
    }

    const originalText = button.textContent;
    button.textContent = "Added!";

    setTimeout(() => {
      button.textContent = originalText;
    }, 1000);
  });
});