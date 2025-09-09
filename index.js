// HTMLの読み込みが完了したら以下の処理を実行
document.addEventListener("DOMContentLoaded", () => {

  // --- ② フェードインアニメーションの設定 ---
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // 要素が画面内に入ったかどうかチェック
      if (entry.isIntersecting) {
        // 入ったら visible クラスを追加（CSSでフェードイン制御）
        entry.target.classList.add("visible");

        // 一度フェードインしたら再監視しない（パフォーマンス向上）
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1 // 10%見えたら発火（要素の10%が表示されたら）
  });

  // --- ③ すべての .fade-in 要素を監視対象にする ---
  const fadeTargets = document.querySelectorAll('.fade-in');
  fadeTargets.forEach(el => observer.observe(el));
});