const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const spots = JSON.parse(fs.readFileSync("./data/spots.json", "utf8"));

function generatePlan({ mood, days, area }) {
  const areaFiltered = spots.filter((spot) => spot.area === area);
  let priorityCategory;

  switch (mood) {
    case "relax":
      priorityCategory = "自然";
      break;
    case "exciting":
      priorityCategory = "食・ショッピング";
      break;
    case "nature":
      priorityCategory = "歴史";
      break;
    default:
      priorityCategory = null;
  }

  const categoryFiltered = areaFiltered.filter(
    (spot) => spot.category === priorityCategory
  );

  const totalDuration = Number(days) * 6 * 60;
  let plan = [];
  let usedTime = 0;

  const startSpot = areaFiltered.find((s) => s.category === "駅");
  if (startSpot) {
    plan.push(startSpot);
  }

  for (let spot of categoryFiltered) {
    if (usedTime + spot.duration <= totalDuration) {
      plan.push(spot);
      usedTime += spot.duration;
    }
  }

  if (Number(days) >= 2) {
    const hotelSpots = areaFiltered.filter((s) => s.category === "宿泊");
    if (hotelSpots.length > 0) {
      plan.push(hotelSpots[0]);
      usedTime += hotelSpots[0].duration;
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

app.listen(port, () => {
  console.log(`🚀 サーバーが http://localhost:${port} で起動しました`);
});