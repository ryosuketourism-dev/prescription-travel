document.addEventListener("DOMContentLoaded", () => {
  const steps = document.querySelectorAll(".step");
  steps.forEach((step) => {
    step.style.display = "block"; // 全表示
  });
});