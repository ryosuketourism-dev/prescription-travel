// ui/budgetDisplay.js - 合計予算の再計算と表示だけを担当するモジュール

/**
 * 合計予算を計算して、指定したHTML要素内に表示する関数
 * @param {Array} plan - 表示中のスポットの配列（各スポットに budget プロパティがある想定）
 * @param {HTMLElement} container - 合計予算の表示を描画する親要素
 */
export function renderBudget(plan, container) {
  // 各スポットの budget を合計して totalBudget に格納
  const totalBudget = plan.reduce((sum, spot) => {
    // spot.budget が undefined や空文字でも 0 として扱えるように、Number() と || でフォロー
    return sum + (Number(spot.budget) || 0);
  }, 0);

  // すでに表示済みの合計予算があれば、重複を避けるため削除してから再描画する
  const existing = container.querySelector(".total-budget");
  if (existing) existing.remove();

  // 新たに予算表示用の div 要素を生成
  const budgetDiv = document.createElement("div");

  // クラス名を設定（CSSで装飾できるように）
  budgetDiv.className = "total-budget";

  // innerHTML に合計金額をセット（toLocaleString() でカンマ付きフォーマットに）
  budgetDiv.innerHTML = `🧾 このプランの合計予算：<strong>${totalBudget.toLocaleString()}円</strong>`;

  // container の末尾に budgetDiv を追加して表示
  container.appendChild(budgetDiv);
}