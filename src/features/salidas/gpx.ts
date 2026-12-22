// Calculate approximate distance and positive elevation gain from track segments,
// without connecting separate segments or smoothing noisy altitude readings.
export function gpxMetrics(text: string) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (
    doc.querySelector("parsererror") ||
    doc.documentElement.localName !== "gpx"
  )
    throw Error("GPX inválido");
  let distance = 0,
    elevation = 0,
    points = 0,
    hasElevation = false;
  const rad = (x: number) => (x * Math.PI) / 180;
  for (const segment of Array.from(doc.getElementsByTagNameNS("*", "trkseg"))) {
    let prev: { lat: number; lon: number; ele: number | null } | null = null;
    for (const pt of Array.from(segment.getElementsByTagNameNS("*", "trkpt"))) {
      const lat = Number(pt.getAttribute("lat")),
        lon = Number(pt.getAttribute("lon"));
      if (
        !pt.hasAttribute("lat") ||
        !pt.hasAttribute("lon") ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        Math.abs(lat) > 90 ||
        Math.abs(lon) > 180
      )
        throw Error("Coordenadas inválidas");
      const raw = pt.getElementsByTagNameNS("*", "ele")[0]?.textContent;
      const ele = raw && Number.isFinite(Number(raw)) ? Number(raw) : null;
      if (ele !== null) hasElevation = true;
      if (prev) {
        const h =
          Math.sin(rad(lat - prev.lat) / 2) ** 2 +
          Math.cos(rad(lat)) *
            Math.cos(rad(prev.lat)) *
            Math.sin(rad(lon - prev.lon) / 2) ** 2;
        distance += 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
        if (ele !== null && prev.ele !== null)
          elevation += Math.max(0, ele - prev.ele);
      }
      prev = { lat, lon, ele };
      points++;
    }
  }
  if (points < 2)
    throw Error("El GPX debe contener una pista de al menos dos puntos.");
  return {
    distanceKm: Math.round(distance * 100) / 100,
    elevationGainM: hasElevation ? Math.round(elevation) : 0,
    hasElevation,
  };
}
