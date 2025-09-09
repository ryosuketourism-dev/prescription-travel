export async function getTravelDuration(origin, destination, travelMode = "WALKING") {
  return new Promise((resolve) => {
    const service = new google.maps.DistanceMatrixService();
    service.getDistanceMatrix(
      {
        origins: [origin],
        destinations: [destination],
        travelMode: travelMode.toUpperCase(), // ← ここを追加！
        unitSystem: google.maps.UnitSystem.METRIC,
      },
      (response, status) => {
        if (status === "OK") {
          const durationSec = response.rows[0].elements[0].duration.value;
          resolve(Math.ceil(durationSec / 60));
        } else {
          console.error("Google Maps APIエラー:", status);
          resolve(15);
        }
      }
    );
  });
}