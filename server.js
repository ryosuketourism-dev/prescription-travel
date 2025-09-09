const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const spots = JSON.parse(fs.readFileSync("./data/spots.json", "utf8"));

// 距離計算用関数（ユークリッド距離）
function getDistance(a, b) {
  return Math.sqrt(Math.pow(a.lat - b.lat, 2) + Math.pow(a.lng - b.lng, 2));
}

function generatePlan({ luxuryType, desireType, moodType, days, departureTime }) {
  const area = "鎌倉";
  const areaFiltered = spots.filter((spot) => spot.area === area);

  const moodTag = luxuryType || null;
  const desireTag = desireType || null;
  const emotionalTag = moodType || null;

  const tagFiltered = areaFiltered.filter((spot) =>
    Array.isArray(spot.tags) &&
    (spot.tags.includes(moodTag) || spot.tags.includes(desireTag) || spot.tags.includes(emotionalTag))
  );

  const lunchSpots = areaFiltered.filter((s) => s.category === "ランチ");
  const dinnerSpots = areaFiltered.filter((s) => s.category === "ディナー");

  const totalDuration = Number(days) * 6 * 60;
  let plan = [];
  let usedTime = 0;

  const startSpot = areaFiltered.find((s) => s.category === "駅");
  if (startSpot) {
    plan.push(startSpot);
  }

  const [depHour, depMin] = (departureTime || "09:00").split(":").map(Number);
  let currentTime = new Date();
  currentTime.setHours(depHour, depMin, 0, 0);

  const addSpot = (spot) => {
    plan.push(spot);
    usedTime += spot.duration;
    currentTime.setMinutes(currentTime.getMinutes() + spot.duration);
  };

  const sortedTagFiltered = startSpot
    ? tagFiltered.sort((a, b) => getDistance(startSpot, a) - getDistance(startSpot, b))
    : tagFiltered;

  for (let spot of sortedTagFiltered) {
    const hour = currentTime.getHours();

    if (hour >= 11 && hour <= 13 && lunchSpots.length > 0) {
      addSpot(lunchSpots[0]);
      lunchSpots.shift();
    }

    if (usedTime + spot.duration <= totalDuration) {
      addSpot(spot);
    }
  }

  const hour = currentTime.getHours();
  if (hour >= 17 && hour <= 19 && dinnerSpots.length > 0) {
    addSpot(dinnerSpots[0]);
  }

  if (Number(days) >= 2) {
    const hotelSpots = areaFiltered.filter((s) => s.category === "宿泊");
    if (hotelSpots.length > 0) {
      addSpot(hotelSpots[0]);
    }
  }

  return plan;
}

app.post("/api/submit", (req, res) => {
  const data = req.body;
  console.log("📦 受け取ったデータ:", data);

  const plan = generatePlan(data);

  res.json({
    message: "プランを提案します！",
    plan: plan,
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`🚀 サーバーが http://localhost:${port} で起動しました`);
});