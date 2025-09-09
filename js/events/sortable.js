// events/sortable.js - SortableJSによる並び替え処理（長押し対応）

import Sortable from "https://cdn.jsdelivr.net/npm/sortablejs@1.15.0/+esm";

/**
 * 並び替え機能を有効化する関数（長押しで発動）
 * @param {HTMLElement} container - スポットを含むコンテナ要素
 * @param {Array} plan - 現在の旅行プラン
 * @param {Object} data - 全体データ（候補など）
 * @param {Function} renderPlan - 再描画関数
 * @param {Function} setPlanCallback - 状態更新関数
 * @param {boolean} showTime - 時刻表示オプション
 */
export function enableSortable(container, plan, data, renderPlan, setPlanCallback, showTime) {
  let isSortableMode = false;
  let longPressTimer;

  // ⏱️ 長押しで並び替えモードON
  container.addEventListener("touchstart", (e) => {
    const card = e.target.closest(".spot-card");
    if (!card) return;

    longPressTimer = setTimeout(() => {
      isSortableMode = true;
      container.classList.add("sortable-mode");

      document.querySelectorAll(".spot-card").forEach((card) => {
        card.classList.add("shaking");
      });
    }, 600); // 600msで長押し認定
  });

  // 🚫 指を離した / スクロールでキャンセル
  container.addEventListener("touchend", () => clearTimeout(longPressTimer));
  container.addEventListener("touchmove", () => clearTimeout(longPressTimer));

  // 🧩 SortableJS初期化（カード全体をドラッグハンドルに設定）
  new Sortable(container, {
    animation: 150,
    handle: ".spot-card", // ← ✅ カード全体が対象
    filter: ".move-card, .total-budget",
    disabled: true, // ← ✅ 初期状態では無効（長押しで有効）

    onStart: (evt) => {
      if (!isSortableMode) evt.preventDefault();
    },

    onEnd: async () => {
      const spotElements = [...container.querySelectorAll(".spot-card")];

      // ✅ 並び順を data-name 属性から取得
      const newOrder = spotElements.map((el) => el.dataset.name);
      const newPlan = newOrder.map((name) => plan.find((s) => s.name === name));

      // 再描画＆状態更新
      await renderPlan(newPlan, data, container, setPlanCallback, showTime);
      setPlanCallback(newPlan);

      // 🔚 並び替えモード終了
      isSortableMode = false;
      container.classList.remove("sortable-mode");
      document.querySelectorAll(".spot-card").forEach((card) => {
        card.classList.remove("shaking");
      });
    }
  });

  // 🔄 並び替えモードの ON/OFF を監視（class 変化によって）
  const observer = new MutationObserver(() => {
    const sortableInstance = Sortable.get(container);
    sortableInstance.option("disabled", !isSortableMode);
  });

  observer.observe(container, { attributes: true, attributeFilter: ["class"] });
}