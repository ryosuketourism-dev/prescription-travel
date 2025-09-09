// mapRenderer.js
export function renderMapAndPolyline(plan, bounds, pathCoordinates) {
  const map = new google.maps.Map(document.getElementById("map"), {
    center: bounds.getCenter(),
    zoom: 14,
  });
  map.fitBounds(bounds);

  plan.forEach((spot) => {
    new google.maps.Marker({
      position: { lat: spot.lat, lng: spot.lng },
      map,
      title: spot.name,
    });
  });

  const polyline = new google.maps.Polyline({
    path: pathCoordinates,
    geodesic: true,
    strokeColor: "#007AFF",
    strokeOpacity: 0.9,
    strokeWeight: 5,
  });
  polyline.setMap(map);
}