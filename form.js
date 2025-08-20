document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("travel-form");

  if (form) {
    const steps = document.querySelectorAll(".step");
    let currentStep = 0;

    // 初期状態（最初だけ表示）
    steps.forEach((step, index) => {
      step.style.opacity = index === 0 ? "1" : "0";
      step.style.display = index === 0 ? "block" : "none";
    });

    document.querySelectorAll(".next").forEach((btn) => {
      btn.addEventListener("click", () => {
        // 現在のステップをフェードアウト
        steps[currentStep].style.opacity = "0";

        setTimeout(() => {
          steps[currentStep].style.display = "none";
          currentStep++;

          if (currentStep < steps.length) {
            steps[currentStep].style.display = "block";

            // 少し遅らせてからフェードイン
            setTimeout(() => {
              steps[currentStep].style.opacity = "1";
            }, 10);
          }
        }, 500); // CSSのtransition時間と合わせる
      });
    });

    document.querySelectorAll(".prev").forEach((btn) => {
      btn.addEventListener("click", () => {
        steps[currentStep].style.opacity = "0";
        setTimeout(() => {
          steps[currentStep].style.display = "none";
          currentStep--;
          steps[currentStep].style.display = "block";
          setTimeout(() => {
            steps[currentStep].style.opacity = "1";
          }, 10);
        }, 500);
      });
    });

    // フォーム送信（ページ遷移あり）
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const mood = formData.get("mood");
      const days = formData.get("days");
      const area = formData.get("area");
      const departureTime = formData.get("departureTime");

      const query = new URLSearchParams({ mood, days, area, departureTime }).toString();
      window.location.href = `result.html?${query}`;
    });
  }
});