// planRenderer.js - プラン表示処理（日付クリックでカレンダー選択機能付き）

import { getTravelDuration } from "./durationUtils.js";
import { createSpotCard } from "./ui/spotCard.js";
import { showCandidateModal } from "./ui/modal.js";
import { renderMapAndPolyline } from "./ui/mapRenderer.js";
import { renderBudget } from "./ui/budgetDisplay.js";
import { enableSortable } from "./events/sortable.js";
import { setupEventHandlers } from "./events/handlers.js";

export async function renderPlan(plan, data, container, setPlanCallback, showTime = true) {
  container.innerHTML = "";

  const mode = (data.transportMode || "walking").toLowerCase();
  const modeIcon = mode === "driving" ? "🚗" : mode === "bicycling" ? "🚲" : "🚶‍♂️";
  const [depHour, depMin] = (data.departureTime ?? "09:00").split(":" ).map(Number);
  let currentTime = new Date();
  currentTime.setHours(depHour, depMin, 0, 0);

  const formatTime = (time) => `${time.getHours().toString().padStart(2, "0")}:${time.getMinutes().toString().padStart(2, "0")}`;
  const formatDate = (time) => `${time.getFullYear()}年${time.getMonth() + 1}月${time.getDate()}日（${"日月火水木金土"[time.getDay()]}）`;

  let totalBudget = 0;
  let currentDay = currentTime.getDate();
  const bounds = new google.maps.LatLngBounds();
  const pathCoordinates = [];

  plan.forEach((spot) => {
    if (spot.startTime && typeof spot.startTime === "string") {
      spot.startTime = new Date(spot.startTime);
    }
  });

  const renderDateHeading = () => {
    const dateHeading = document.createElement("h2");
    dateHeading.classList.add("day-heading");
    dateHeading.textContent = `🗓️ ${formatDate(currentTime)}`;
    dateHeading.style.cursor = "pointer";

    // Flatpickrを起動
    dateHeading.addEventListener("click", () => {
      flatpickr(dateHeading, {
        defaultDate: currentTime,
        locale: "ja",
        onChange: ([selectedDate]) => {
          if (selectedDate) {
            currentTime = new Date(selectedDate.setHours(depHour, depMin, 0, 0));
            renderPlan(plan, data, container, setPlanCallback, showTime);
            setPlanCallback(plan);
          }
        },
      }).open();
    });

    container.appendChild(dateHeading);
  };
  renderDateHeading();

  for (let i = 0; i < plan.length; i++) {
    const spot = plan[i];
    bounds.extend(new google.maps.LatLng(spot.lat, spot.lng));
    pathCoordinates.push({ lat: spot.lat, lng: spot.lng });

    const start = new Date(currentTime);
    currentTime.setMinutes(currentTime.getMinutes() + spot.duration);
    const end = new Date(currentTime);

    spot.startTime = new Date(start);
    spot.arrivalTime = formatTime(start);
    spot.leaveTime = formatTime(end);

    if (!isNaN(spot.budget)) {
      totalBudget += Number(spot.budget);
    }

    const spotDiv = createSpotCard(spot, i);
    spotDiv.dataset.name = spot.name;
    if (spot.category === "宿泊") spotDiv.classList.add("hotel");
    if (spot.category === "ランチ") spotDiv.classList.add("lunch");
    if (spot.category === "ディナー") spotDiv.classList.add("dinner");
    container.appendChild(spotDiv);

    const infoBtn = spotDiv.querySelector(".dli-information-circle");
    const detailsBox = spotDiv.querySelector(".spot-details");
    if (infoBtn && detailsBox) {
      infoBtn.addEventListener("click", () => {
        detailsBox.classList.toggle("open");
      });
    }

    const addButton = document.createElement("button");
    addButton.className = "add-candidate-btn";
    addButton.textContent = "➕ 他のスポットを追加する";
    addButton.addEventListener("click", async () => {
      const allCandidates = Array.isArray(data.spotCandidates) ? data.spotCandidates : [];
      const sameCategorySpots = allCandidates.filter(s => !plan.find(p => p.name === s.name));

      if (sameCategorySpots.length === 0) {
        alert("追加できる候補がありませんでした");
        return;
      }

      const candidate = await showCandidateModal(sameCategorySpots);
      if (candidate) {
        plan.splice(i + 1, 0, candidate);
        await renderPlan(plan, data, container, setPlanCallback, showTime);
        setPlanCallback(plan);
      }
    });
    container.appendChild(addButton);

    if (i < plan.length - 1) {
      const nextSpot = plan[i + 1];
      const duration = await getTravelDuration(
        { lat: spot.lat, lng: spot.lng },
        { lat: nextSpot.lat, lng: nextSpot.lng },
        mode
      );
      currentTime.setMinutes(currentTime.getMinutes() + duration);

      const moveCard = document.createElement("div");
      moveCard.classList.add("move-card");
      const mapLink = `https://www.google.com/maps/dir/?api=1&origin=${spot.lat},${spot.lng}&destination=${nextSpot.lat},${nextSpot.lng}&travelmode=${mode}`;
      moveCard.innerHTML = `
        <div class="move-inline">
          <span class="move-text">${modeIcon} 移動（約${duration}分）</span>
          <a href="${mapLink}" target="_blank" class="map-btn">🗌️ 地図で見る</a>
        </div>`;
      container.appendChild(moveCard);
    }

    if (spot.category === "宿泊") {
      currentTime.setDate(currentTime.getDate() + 1);
      currentTime.setHours(9, 0, 0, 0);
      currentDay = currentTime.getDate();
      renderDateHeading();
      continue;
    }

    if (currentTime.getDate() !== currentDay) {
      currentDay = currentTime.getDate();
      currentTime.setHours(9, 0, 0, 0);
      renderDateHeading();
    }
  }

  renderMapAndPolyline(plan, bounds, pathCoordinates);
  renderBudget(plan, container);
  setupEventHandlers(container, plan, data, renderPlan, setPlanCallback, showTime);
  enableSortable(container, plan, data, renderPlan, setPlanCallback, showTime);
}
