document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("travel-form");
  const steps = document.querySelectorAll(".step");
  let currentStep = 0;

  function showStep(stepIndex) {
  const current = document.querySelector(".step.active");

  if (current) {
    current.classList.remove("active");
    current.classList.add("fade-out");

    // フェードアウト後に非表示＆次のステップ表示
    setTimeout(() => {
      current.style.display = "none";
      current.classList.remove("fade-out");

      const next = steps[stepIndex];
      next.style.display = "block";
      next.classList.add("active", "fade-in");

      // アニメーション終わったらクラス削除
      setTimeout(() => {
        next.classList.remove("fade-in");
      }, 400);
    }, 400);
  } else {
    // 初回表示
    const next = steps[stepIndex];
    next.style.display = "block";
    next.classList.add("active");
  }
}

  showStep(currentStep);

  // クリックで次へ（checked再選択でも反応）
  const allOptions = document.querySelectorAll(".text-options input[type='radio']");
  allOptions.forEach((option) => {
    option.addEventListener("click", () => {
      // 強制的に選択状態を更新
      option.checked = true;
      setTimeout(() => {
        if (currentStep < steps.length - 1) {
          currentStep++;
          showStep(currentStep);
        }
      }, 100);
    });
  });

  // 「戻る」ボタン
  const prevButtons = document.querySelectorAll(".prev");
  prevButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (currentStep > 0) {
        currentStep--;
        showStep(currentStep);
      }
    });
  });

  // フォーム送信
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const query = new URLSearchParams(Object.fromEntries(formData)).toString();
    window.location.href = `result.html?${query}`;
  });
});