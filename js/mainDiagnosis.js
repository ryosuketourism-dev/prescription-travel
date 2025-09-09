import { scoreByTag, calcHybridScore } from './scoreUtils.js';
import { optimizeVisitOrder } from './optimizer.js';
import { renderPlan } from './planRenderer.js';

export function handleDiagnosisMode(params) {
  (async () => {
    let currentRoutePath = null;
    let plan = [];
    let unselectedSpots = [];
    let originalPlan = [];
    let previousPlan = [];

    function getMaxDistanceKm(mode) {
      switch (mode.toUpperCase()) {
        case "WALKING":
          return 2;
        case "BICYCLING":
          return 5;
        case "DRIVING":
          return 20;
        default:
          return 2;
      }
    }

    const data = {
      luxuryType: params.get("luxuryType"),
      days: params.get("days"),
      departureTime: params.get("departureTime") || "09:00",
      desireType: params.get("desireType"),
      moodType: params.get("moodType"),
      transportMode: (params.get("transportMode") || "walking").toUpperCase(),
      isFreeMode: false,
    };

    console.log("📦 送信するデータ:", data);

    const resultBox = document.getElementById("result-box");
    resultBox.innerHTML = "";

    const container = document.createElement("div");
    container.classList.add("result-container");
    container.id = "sortable-container";
    resultBox.appendChild(container);

    const showTimeCheckbox = document.getElementById("toggle-time");
    let showTime = showTimeCheckbox?.checked ?? true;

    const undoControls = document.createElement("div");
    undoControls.id = "undo-controls";
    undoControls.innerHTML = `
      <button id="undo-btn">↩️ 元に戻す（直前）</button>
      <button id="reset-btn">🔄 最初の状態に戻す</button>
    `;
    resultBox.insertBefore(undoControls, container);

    document.getElementById("undo-btn").addEventListener("click", async () => {
      if (previousPlan.length > 0) {
        [plan, previousPlan] = [previousPlan, plan];
        await renderPlan(plan, data, container, (updatedPlan) => {
          plan = updatedPlan;
        }, showTime, unselectedSpots);
      }
    });

    document.getElementById("reset-btn").addEventListener("click", async () => {
      if (originalPlan.length > 0) {
        previousPlan = [...plan];
        plan = JSON.parse(JSON.stringify(originalPlan));
        await renderPlan(plan, data, container, (updatedPlan) => {
          plan = updatedPlan;
        }, showTime, unselectedSpots);
      }
    });

    try {
      const res = await fetch("http://192.168.0.126:3000/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      console.log("📥 サーバーからのレスポンス:", result);

      const msg = document.createElement("h3");
      msg.textContent = result.message;
      resultBox.insertBefore(msg, container);

      const allSpots = result.plan || [];
      if (allSpots.length === 0) {
        resultBox.innerHTML += `<p>プランが見つかりませんでした。</p>`;
        return;
      }

      const baseSpot = allSpots.find(s => s.category === "駅") || allSpots[0];
      const normalSpots = allSpots.filter(s => s !== baseSpot && s.category !== "宿泊");
      const hotelSpots = allSpots.filter(s => s.category === "宿泊");

      const scored = await calcHybridScore(normalSpots, baseSpot, data);

      const maxDistanceKm = getMaxDistanceKm(data.transportMode);
      const filtered = scored.filter(s => {
        const dx = s.lat - baseSpot.lat;
        const dy = s.lng - baseSpot.lng;
        const distanceKm = Math.sqrt(dx * dx + dy * dy) * 111;
        return distanceKm <= maxDistanceKm;
      });

      filtered.sort((a, b) => b.finalScore - a.finalScore);
      const ordered = optimizeVisitOrder(filtered);

      const alreadyHasHotel = ordered.some(s => s.category === "宿泊");
      if (!alreadyHasHotel && hotelSpots.length > 0) {
        const hotel = hotelSpots[0];
        hotel.fixedStartTime = "20:00";
        ordered.push(hotel);
      }

      plan = [baseSpot, ...ordered];
      originalPlan = JSON.parse(JSON.stringify(plan));

      const usedSpotNames = new Set(plan.map(s => s.name));
      unselectedSpots = allSpots.filter(s => !usedSpotNames.has(s.name) && s.category !== "駅");

      console.log("🧭 最終プラン順（宿泊追加済）:", plan);
      console.log("📂 未選出スポット候補:", unselectedSpots);

      await renderPlan(plan, data, container, (updatedPlan) => {
        plan = updatedPlan;
      }, showTime, unselectedSpots);

      const spotList = document.getElementById("unselected-spots");
      spotList.innerHTML = "";

      unselectedSpots.forEach((spot) => {
        const card = document.createElement("div");
        card.className = "spot-card";
        card.innerHTML = `
          <h3>${spot.name}</h3>
          <p>${spot.description || '説明はありません'}</p>
        `;
        card.addEventListener("click", async () => {
          previousPlan = [...plan];
          plan.splice(plan.length - 1, 0, spot);
          const usedSpotNames = new Set(plan.map(s => s.name));
          unselectedSpots = allSpots.filter(s => !usedSpotNames.has(s.name) && s.category !== "駅");
          await renderPlan(plan, data, container, (updatedPlan) => {
            plan = updatedPlan;
          }, showTime, unselectedSpots);
        });
        spotList.appendChild(card);
      });

      new Sortable(container, {
        animation: 150,
        handle: ".spot-card",
        filter: ".move-card, .total-budget, .day-heading",
        onEnd: async () => {
          previousPlan = [...plan];

          const reordered = [];
          const cards = container.querySelectorAll(".spot-card");

          for (let card of cards) {
            const nameElem = card.querySelector(".spot-name");
            if (!nameElem) continue;

            const name = nameElem.getAttribute("data-name")?.trim();
            const spot = plan.find((s) => s.name.trim() === name);

            if (spot) {
              reordered.push(spot);
            } else {
              console.warn("⚠️ 見つからなかったスポット名:", name);
            }
          }

          if (reordered.length === 0) {
            console.error("🚨 並び替え後のplanが空です。描画をスキップします。");
            return;
          }

          reordered.forEach(s => {
            if (s.fixedStartTime) delete s.fixedStartTime;
          });

          const lastSpot = reordered[reordered.length - 1];
          if (lastSpot && lastSpot.category === "宿泊") {
            lastSpot.fixedStartTime = "20:00";
          }

          plan = reordered;

          const usedSpotNames = new Set(plan.map(s => s.name));
          unselectedSpots = allSpots.filter(s => !usedSpotNames.has(s.name) && s.category !== "駅");

          console.log("🔄 並び替え後のplan:", plan);
          console.log("📂 更新後の未選出スポット:", unselectedSpots);

          showTime = showTimeCheckbox?.checked ?? true;
          await renderPlan(plan, data, container, (updatedPlan) => {
            plan = updatedPlan;
          }, showTime, unselectedSpots);
        },
      });

      showTimeCheckbox?.addEventListener("change", async () => {
        showTime = showTimeCheckbox.checked;
        await renderPlan(plan, data, container, (updatedPlan) => {
          plan = updatedPlan;
        }, showTime, unselectedSpots);
      });
    } catch (err) {
      console.error("❌ 結果取得エラー:", err);
      resultBox.textContent = "エラーが発生しました。もう一度お試しください。";
    }
  })();
}