export function scoreByTag(spot, data) {
  const tagSet = new Set(spot.tags);
  let score = 0;
  if (data.luxuryType && tagSet.has(data.luxuryType)) score++;
  if (data.desireType && tagSet.has(data.desireType)) score++;
  if (data.moodType && tagSet.has(data.moodType)) score++;
  return score;
}

export async function calcHybridScore(spots, baseSpot, data) {
  const service = new google.maps.DistanceMatrixService();
  const origins = [new google.maps.LatLng(baseSpot.lat, baseSpot.lng)];
  const destinations = spots.map(s => new google.maps.LatLng(s.lat, s.lng));

  return new Promise((resolve) => {
    service.getDistanceMatrix({
      origins,
      destinations,
      travelMode: "WALKING",
      unitSystem: google.maps.UnitSystem.METRIC,
    }, (response, status) => {
      if (status !== "OK") {
        resolve(spots.map(s => ({ ...s, finalScore: scoreByTag(s, data) })));
        return;
      }
      const elements = response.rows[0].elements;
      const scored = spots.map((spot, idx) => {
        const tagScore = scoreByTag(spot, data);
        const dist = elements[idx].distance.value;
        const distCoef = dist < 1000 ? 1.0 : dist < 3000 ? 0.8 : 0.5;
        return { ...spot, finalScore: tagScore * distCoef };
      });
      resolve(scored);
    });
  });
}