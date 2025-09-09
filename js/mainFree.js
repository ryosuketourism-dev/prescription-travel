import { renderPlan } from './planRenderer.js';

export async function handleFreeMode(params) {
  let plan = [];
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

  // 📦 診断結果の表示エリア（HTMLの<div id="result-box">）を取得
const resultBox = document.getElementById("result-box");

// 💥 一度中身を空にして、前回の描画内容をリセット（再描画に備える）
resultBox.innerHTML = "";

// 📦 スポットの表示用コンテナを作成（後でスポットカードを入れる）
const container = document.createElement("div");

// 🎨 CSSクラス "result-container" を付けて、見た目を整える
container.classList.add("result-container");

// 🏷️ 並び替え可能な領域としてIDを設定（SortableJSがこのIDを使って操作）
container.id = "sortable-container";

// 📥 作成したcontainerを、resultBoxの中に追加
resultBox.appendChild(container);

// 🕒 「時間を表示するかどうか」のチェックボックスを取得（なければnull）
const showTimeCheckbox = document.getElementById("toggle-time");

// ✅ チェックボックスが存在すればその状態（true/false）を、なければデフォルトで true を設定
let showTime = showTimeCheckbox?.checked ?? true;

// 🔙「元に戻す」ボタンを配置するためのdivを作成
const undoControls = document.createElement("div");

// 🏷️ IDを "undo-controls" に設定（スタイルや他要素と区別するため）
undoControls.id = "undo-controls";

// 🔘 ボタンHTMLをinnerHTMLで挿入（↩️の絵文字＋「元に戻す（直前）」テキスト）
undoControls.innerHTML = `
  <button id="undo-btn">↩️ 元に戻す（直前）</button>
`;

// ⬆️ undoボタンはスポット表示よりも上に表示したいため、containerの前に挿入
resultBox.insertBefore(undoControls, container);

// 🔁 undoボタンがクリックされたときのイベントリスナーを登録
document.getElementById("undo-btn").addEventListener("click", async () => {

  // ⛔ previousPlan に保存されたプランがあれば実行
  if (previousPlan.length > 0) {
    
    // 🔄 planとpreviousPlanを入れ替える（スワップ処理）
    [plan, previousPlan] = [previousPlan, plan];

    // 🖼️ 再描画：renderPlan関数で、入れ替え後のplanを描画し直す
    await renderPlan(
      plan,                       // 新しいプラン
      {
        spotCandidates,          // 候補スポット（変更なし）
        isFreeMode: true,        // フリーモードとして動作
      },
      container,                 // 描画先のDOM要素
      (updatedPlan) => {         // 描画後、planに最新データを反映
        plan = updatedPlan;
      },
      showTime                   // 時間表示ON/OFF
    );
  }
});

// 🗺️ 今後使用するスポット候補を入れるための配列（初期化）
let spotCandidates = [];

  try {
    const spotData = params.get("spots");

    if (!spotData) {
      console.log("🌟 'spots' が無いので、spots.json から駅のみ読み込みます");
      const response = await fetch("data/spots.json");
      const allSpots = await response.json();

      plan = allSpots.filter(s => s.category === "駅");
      spotCandidates = allSpots.filter(s => s.category !== "宿泊");

      previousPlan = JSON.parse(JSON.stringify(plan));
    } else {
      const decodedData = decodeURIComponent(spotData);
      plan = JSON.parse(decodedData);

      plan.forEach((spot) => {
        if (!spot.departureTime) {
          spot.departureTime = "09:00";
        }
      });

      const response = await fetch("./data/spots.json");
      const allSpots = await response.json();
      spotCandidates = allSpots.filter(s => s.category !== "宿泊");

      previousPlan = JSON.parse(JSON.stringify(plan));
    }

    console.log("📥 読み込んだスポット:", plan);

    await renderPlan(plan, {
      spotCandidates,
      isFreeMode: true,
    }, container, (updatedPlan) => {
      plan = updatedPlan;
    }, showTime);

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
          console.error("🚨 並び替え後の plan が空です。描画をスキップします。\n");
          return;
        }

        reordered.forEach(s => {
          if (s.fixedStartTime) delete s.fixedStartTime;
        });

        plan = reordered;
        await renderPlan(plan, {
          spotCandidates,
          isFreeMode: true,
        }, container, (updatedPlan) => {
          plan = updatedPlan;
        }, showTime);
      },
    });

    showTimeCheckbox?.addEventListener("change", async () => {
      showTime = showTimeCheckbox.checked;
      await renderPlan(plan, {
        spotCandidates,
        isFreeMode: true,
      }, container, (updatedPlan) => {
        plan = updatedPlan;
      }, showTime);
    });

    // 🔽 候補スポット一覧を表示するセクションを作成
    const candidateSection = document.querySelector(".candidate-section") || document.createElement("div");
    candidateSection.classList.add("candidate-section");
    candidateSection.style.display = "none"; // 初期は非表示
    candidateSection.innerHTML = `<h2>🗺️ スポットを選んで追加</h2>`;
    resultBox.appendChild(candidateSection);

    spotCandidates.forEach((spot) => {
      const card = document.createElement("div");
      card.classList.add("spot-card", "candidate-card");

      card.innerHTML = `
        <h3 class="spot-name" data-name="${spot.name}">${spot.name}</h3>
        <p>${spot.description || "説明なし"}</p>
        <button class="add-btn">➕ このスポットを追加</button>
      `;

      card.querySelector(".add-btn").addEventListener("click", async () => {
        previousPlan = [...plan];

        const lastDeparture = plan.length > 0 ? plan[plan.length - 1].departureTime : "09:00";
        const newSpot = { ...spot, departureTime: lastDeparture };

        plan.push(newSpot);

        await renderPlan(plan, {
          spotCandidates,
          isFreeMode: true,
        }, container, (updatedPlan) => {
          plan = updatedPlan;
        }, showTime);
      });

      candidateSection.appendChild(card);
    });

  } catch (err) {
    console.error("❌ プラン読み込みエラー:", err);
    resultBox.textContent = "エラーが発生しました。もう一度お試しください。";
  }

  // ➕ 他のスポットを追加ボタン押下時に候補エリアをトグル表示
  document.querySelector(".add-other-spot-btn")?.addEventListener("click", () => {
    const section = document.querySelector(".candidate-section");
    if (section) {
      section.style.display = section.style.display === "none" ? "block" : "none";
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}