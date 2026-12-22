import { numberOr } from "../features/viento/model.mjs";
export async function fetchWeather(lat, lon) {
  const query = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      "temperature_2m,surface_pressure,wind_speed_10m,wind_direction_10m",
    wind_speed_unit: "kmh",
    temperature_unit: "celsius",
  });
  const res = await fetch("https://api.open-meteo.com/v1/forecast?" + query, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw Error("No se pudo consultar el clima");
  const { current } = await res.json();
  const out = {
    tempC: numberOr(current?.temperature_2m, NaN),
    pHpa: numberOr(current?.surface_pressure, NaN),
    windKmh: numberOr(current?.wind_speed_10m, NaN),
    windDirection: numberOr(current?.wind_direction_10m, NaN),
  };
  if (
    ![out.tempC, out.pHpa, out.windKmh].every(Number.isFinite) ||
    out.pHpa <= 0 ||
    out.tempC <= -273.15 ||
    out.windKmh < 0
  )
    throw Error("Datos meteorológicos incompletos");
  return out;
}
export async function reverseGeocode(lat, lon) {
  const query = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    localityLanguage: "es",
  });
  const res = await fetch(
    "https://api.bigdatacloud.net/data/reverse-geocode-client?" + query,
    { signal: AbortSignal.timeout(5000) },
  );
  if (!res.ok) throw Error("No se encontró la localidad");
  const data = await res.json();
  return data.city || data.locality || data.principalSubdivision || null;
}
