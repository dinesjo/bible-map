// Distances are between the source's reference points, including when a
// proposal refers to a whole region. They are never an uncertainty radius.
export function separationKm(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function comparisonFor(place, modernId) {
  if (!modernId) return null;
  const alternative = place?.alternatives.find(item => item.modernId === modernId);
  if (!alternative || !separationKm(place, alternative)) return null;
  return alternative;
}
