// mainDiagnosis.js から handleDiagnosisMode 関数を読み込む（診断モードの処理用）
import { handleDiagnosisMode } from './mainDiagnosis.js';

// mainFree.js から handleFreeMode 関数を読み込む（自由選択モードの処理用）
import { handleFreeMode } from './mainFree.js';

// Google Maps API 読み込み後に自動的に呼び出される「初期化関数」をグローバル変数として定義
// → Google Mapsの<script>に「&callback=initApp」と指定している場合、この関数が最初に実行される
window.initApp = () => {
  // URLのクエリパラメータ（例: ?mode=free）を解析する
  const params = new URLSearchParams(window.location.search);

  // modeパラメータの値が "free" かどうかを判定する
  const isFreeMode = params.get("mode") === "free";

  // mode=free なら自由選択モードを起動
  if (isFreeMode) {
    handleFreeMode(params);  // mainFree.js の関数を実行（引数にparams渡す）
  } else {
    // それ以外（modeが指定されていない or "free" 以外）なら診断モードを起動
    handleDiagnosisMode(params);  // mainDiagnosis.js の関数を実行
  }
};