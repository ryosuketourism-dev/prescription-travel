export function showCandidateModal(candidates = []) {
  return new Promise((resolve) => {
    if (!Array.isArray(candidates) || candidates.length === 0) {
      alert("候補スポットが存在しません。");
      resolve(null);
      return;
    }

    const modal = document.createElement("div");
    modal.className = "candidate-modal";
    modal.innerHTML = `<div class="modal-inner"><h3>追加するスポットを選んでください</h3></div>`;

    candidates.forEach(candidate => {
      const card = document.createElement("div");
      card.className = "candidate-card";
      card.innerHTML = `
  <img src="${candidate.image}" alt="${candidate.name}" class="spot-image">
  <div class="spot-name">${candidate.name}</div>
  <div class="spot-description">${candidate.description || '説明なし'}</div>
  <div class="spot-meta">

    <span class="spot-budget">予算：${candidate.budget ? candidate.budget + '円' : '不明'}</span><br>

  </div>
`;
      card.addEventListener("click", () => {
        resolve(candidate);
        document.body.removeChild(modal);
      });
      modal.querySelector(".modal-inner").appendChild(card);
    });

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "キャンセル";
    cancelBtn.addEventListener("click", () => {
      resolve(null);
      document.body.removeChild(modal);
    });
    modal.querySelector(".modal-inner").appendChild(cancelBtn);

    document.body.appendChild(modal);
  });
}