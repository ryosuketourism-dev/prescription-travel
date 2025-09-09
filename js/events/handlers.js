// events/handlers.js
import { getTravelDuration } from "../durationUtils.js";

/**
 * プラン表示後の各イベント（削除・編集・時間変更）をバインドする
 * @param {HTMLElement} container - 表示コンテナ
 * @param {Array} plan - 現在のプラン
 * @param {Object} data - 全体データ（候補スポットなど）
 * @param {Function} renderPlan - 再描画関数
 * @param {Function} setPlanCallback - 親への更新通知関数
 * @param {Boolean} showTime - 時刻表示フラグ
 */
export function setupEventHandlers(container, plan, data, renderPlan, setPlanCallback, showTime = true) {
  const mode = (data.transportMode || "walking").toLowerCase();

  // 滞在時間変更
  container.querySelectorAll(".duration-input").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const index = parseInt(e.target.dataset.index);
      const value = parseInt(e.target.value);
      if (!isNaN(index) && !isNaN(value) && value >= 0) {
        plan[index].duration = value;
        await renderPlan(plan, data, container, setPlanCallback, showTime);
        setPlanCallback(plan);
      }
    });
  });

  // 開始時刻変更（以降も再計算）
  container.querySelectorAll(".start-time-input").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const index = parseInt(e.target.dataset.index);
      const [h, m] = e.target.value.split(":").map(Number);
      if (!isNaN(index) && !isNaN(h) && !isNaN(m)) {
        const newTime = new Date();
        newTime.setHours(h, m, 0, 0);
        plan[index].startTime = newTime;

        let current = new Date(newTime);
        for (let i = index; i < plan.length; i++) {
          plan[i].startTime = new Date(current);
          current.setMinutes(current.getMinutes() + plan[i].duration);
          if (i < plan.length - 1) {
            const moveDuration = await getTravelDuration(
              { lat: plan[i].lat, lng: plan[i].lng },
              { lat: plan[i + 1].lat, lng: plan[i + 1].lng },
              mode
            );
            current.setMinutes(current.getMinutes() + moveDuration);
          }
        }

        await renderPlan(plan, data, container, setPlanCallback, showTime);
        setPlanCallback(plan);
      }
    });
  });

  // スポット削除
  container.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const index = parseInt(e.target.dataset.index);
      if (!isNaN(index)) {
        plan.splice(index, 1);
        await renderPlan(plan, data, container, setPlanCallback, showTime);
        setPlanCallback(plan);
      }
    });
  });

  // スポット編集（候補との差し替え）
  container.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const index = parseInt(e.target.dataset.index);
      const oldSpot = plan[index];
      const candidates = data.isFreeMode
        ? data.spotCandidates?.filter(s => s.name !== oldSpot.name)
        : data.spotCandidates?.filter(s => s.category === oldSpot.category && s.name !== oldSpot.name);
      if (!candidates || candidates.length === 0) {
        return alert("代替スポットが見つかりませんでした。");
      }

      const names = candidates.map(c => c.name).join("\n");
      const newName = prompt(`次の中から差し替えスポットを選んで名前を入力してください:\n\n${names}`);
      const newSpot = candidates.find(c => c.name === newName);
      if (newSpot) {
        plan[index] = newSpot;
        await renderPlan(plan, data, container, setPlanCallback, showTime);
        setPlanCallback(plan);
      }
    });
  });
}