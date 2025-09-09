/**
 * スポットカードのDOM要素を生成する関数
 * @param {Object} spot - スポット情報（name, image, category, duration, etc.）
 * @param {number} i - 表示順のインデックス（操作ボタンで使う）
 * @returns {HTMLElement} - スポット1つ分のHTML構造（div要素）
 */
export function createSpotCard(spot, i) {
  // ベースとなる外枠のdiv（カード全体を包む）
  const spotDiv = document.createElement("div");
  spotDiv.className = "spot-card";
  spotDiv.dataset.draggable = "true"; // ✅ 長押し有効にするために追加！

  // 表示名（spot.nameが整形済みの場合も想定）
  const displayName = spot.name;

  // カードの中身（inner）をテンプレートリテラルで作る
  let spotInnerHTML = `
  <div class="spot-card-inner shake-target">
  
    <!-- 到着・出発時刻カラム -->
    
<div class="spot-time-column">
  ${spot.category !== "駅" ? `<div class="arrival-time">${spot.arrivalTime || "???"}</div>` : ""}
  <div class="leave-time">${spot.leaveTime || "???"}</div>
</div>

    <!-- ✅ 赤と青をまとめるラッパー -->
    <div class="spot-info-container">
    
      <!-- 赤い部分 -->
      <div class="spot-main-content">
        <div class="spot-header">
          <div class="spot-name" data-name="${spot.name}">📍 ${displayName}</div>
          <button class="edit-btn" data-index="${i}">✏️</button>
          <button class="remove-btn" data-index="${i}">🗑</button>
          <span class="dli-information-circle"><span></span></span>
        </div>

        <div class="spot-details">
          <p>営業時間：${spot.openHours || "不明"}</p>
          <p><a href="${spot.url}" target="_blank">${spot.url}</a></p>
          <p>${spot.description || "説明はありません。"}</p>
        </div>
      </div>
`;

if (spot.category !== "駅") {
  spotInnerHTML += `
      <!-- 青い部分 -->
      <div class="spot-content-wrapper">
        <img src="${spot.image}" alt="${spot.name}" class="spot-image">
        <div class="spot-info">
          <div>予算：約${spot.budget}円</div>
          <div>滞在時間：
            <input type="number" value="${spot.duration}" class="duration-input" data-index="${i}" style="width: 60px"> 分
          </div>
        </div>
      </div>`;
}

spotInnerHTML += `
    </div> <!-- ← spot-info-container の閉じタグ -->
  </div> <!-- ← spot-card-inner の閉じタグ -->
`;

  // 作ったHTML文字列を DOM に流し込む
  spotDiv.innerHTML = spotInnerHTML;

  // 最終的に構築したカードのdivを返す（result.jsなどでappend用）
  return spotDiv;
}