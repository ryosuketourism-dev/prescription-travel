export function optimizeVisitOrder(spots) {
  if (spots.length <= 1) return spots;
  const visited = [];
  let current = spots[0];
  visited.push(current);
  const remaining = spots.slice(1);

  while (remaining.length > 0) {
    let minDist = Infinity;
    let nextIndex = -1;
    for (let i = 0; i < remaining.length; i++) {
      const dx = current.lat - remaining[i].lat;
      const dy = current.lng - remaining[i].lng;
      const dist = dx * dx + dy * dy;
      if (dist < minDist) {
        minDist = dist;
        nextIndex = i;
      }
    }
    current = remaining.splice(nextIndex, 1)[0];
    visited.push(current);
  }

  return visited;
}