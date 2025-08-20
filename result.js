document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const data = {
    mood: params.get("mood"),
    days: params.get("days"),
    area: params.get("area"),
    departureTime: params.get("departureTime") || "09:00",
  };

  const resultBox = document.getElementById("result-box");

  try {
    const res = await fetch("http://localhost:3000/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    resultBox.innerHTML = `<h3>${result.message}</h3>`;

    let plan = result.plan;

    const container = document.createElement("div");
    container.classList.add("result-container");
    container.id = "sortable-container";

    resultBox.appendChild(container);

    const renderPlan = async () => {
      container.innerHTML = ""; // 一旦クリア
      const [depHour, depMin] = data.departureTime.split(":").map(Number);
      let currentTime = new Date();
      currentTime.setHours(depHour, depMin, 0, 0);

      const formatTime = (time) =>
        `${time.getHours().toString().padStart(2, "0")}:${time
          .getMinutes()
          .toString()
          .padStart(2, "0")}`;

      let totalBudget = 0;

      for (let i = 0; i < plan.length; i++) {
        const spot = plan[i];

        const start = new Date(currentTime);
        currentTime.setMinutes(currentTime.getMinutes() + spot.duration);
        const end = new Date(currentTime);
        const startStr = formatTime(start);
        const endStr = formatTime(end);

        const spotDiv = document.createElement("div");
        spotDiv.classList.add("spot-card");
        if (spot.category === "宿泊") spotDiv.classList.add("hotel");

        if (!isNaN(spot.budget)) {
          totalBudget += Number(spot.budget);
        }

        if (spot.category === "駅") {
          spotDiv.innerHTML = `
            <div class="spot-header">
              <div class="spot-time">${startStr}</div>
              <div class="spot-name">📍 ${spot.name}</div>
            </div>
          `;
        } else {
          spotDiv.innerHTML = `
            <div class="spot-header">
              <div class="spot-time">${startStr}〜${endStr}</div>
              <div class="spot-name">📍 ${spot.name}</div>
            </div>
            <img src="${spot.image}" alt="${spot.name}" class="spot-image">
            <div class="spot-info">
              <div>💴 予算：${spot.budget}円</div>
              <div>🕐 営業時間：${spot.openHours}</div>
              <div>🕓 滞在時間：${spot.duration}分</div>
              <div>🔗 <a href="${spot.url}" target="_blank">詳細を見る</a></div>
            </div>
          `;
        }

        container.appendChild(spotDiv);

        if (i < plan.length - 1) {
          const nextSpot = plan[i + 1];
          const duration = await getWalkingDuration(
            { lat: spot.lat, lng: spot.lng },
            { lat: nextSpot.lat, lng: nextSpot.lng }
          );

          currentTime.setMinutes(currentTime.getMinutes() + duration);

          const moveCard = document.createElement("div");
          moveCard.classList.add("move-card");

          const mapLink = `https://www.google.com/maps/dir/?api=1&origin=${spot.lat},${spot.lng}&destination=${nextSpot.lat},${nextSpot.lng}&travelmode=walking`;

          moveCard.innerHTML = `
            <div class="move-inline">
              <span class="move-text">🚶‍♂️ 移動（約${duration}分）</span>
              <a href="${mapLink}" target="_blank" class="map-btn">🗺️ 地図で見る</a>
            </div>
          `;
          container.appendChild(moveCard);
        }
      }

      const budgetDiv = document.createElement("div");
      budgetDiv.classList.add("total-budget");
      budgetDiv.innerHTML = `🧾 このプランの合計予算：<strong>${totalBudget.toLocaleString()}円</strong>`;
      container.appendChild(budgetDiv);
    };

    await renderPlan();

    new Sortable(container, {
      animation: 150,
      handle: ".spot-card",
      filter: ".move-card, .total-budget",
      onEnd: async () => {
        const reordered = [];
        const cards = container.querySelectorAll(".spot-card");
        for (let card of cards) {
          const name = card.querySelector(".spot-name").textContent.replace("📍 ", "");
          const spot = plan.find((s) => s.name === name);
          if (spot) reordered.push(spot);
        }
        plan = reordered;
        await renderPlan(); // 再描画（再計算も含む）
      },
    });

  } catch (err) {
    console.error("❌ 結果取得エラー:", err);
    resultBox.textContent = "エラーが発生しました。もう一度お試しください。";
  }

  const ssBtn = document.getElementById("screenshot-btn");
  if (ssBtn) {
    ssBtn.addEventListener("click", () => {
      const target = document.querySelector(".result-container");
      html2canvas(target).then((canvas) => {
        const link = document.createElement("a");
        link.download = "travel-plan.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
      });
    });
  }

  const toggleTime = document.getElementById("toggle-time");
  if (toggleTime) {
    toggleTime.addEventListener("change", (e) => {
      const show = e.target.checked;
      document.querySelectorAll(".spot-time").forEach((el) => {
        el.style.display = show ? "block" : "none";
      });
      document.querySelectorAll(".move-text").forEach((el) => {
        el.style.display = show ? "inline-block" : "none";
      });
    });
  }
});

async function getWalkingDuration(origin, destination) {
  return new Promise((resolve) => {
    const service = new google.maps.DistanceMatrixService();
    service.getDistanceMatrix(
      {
        origins: [origin],
        destinations: [destination],
        travelMode: "WALKING",
        unitSystem: google.maps.UnitSystem.METRIC,
      },
      (response, status) => {
        if (status === "OK") {
          const durationSec = response.rows[0].elements[0].duration.value;
          resolve(Math.ceil(durationSec / 60));
        } else {
          console.error("Google Maps APIエラー:", status);
          resolve(15);
        }
      }
    );
  });
}
