import { numberOr } from "../features/viento/model.mjs";
import { SITE } from "../features/horarios/calendar.mjs";

export async function fetchRideForecast(date, time, signal) {
  const hour = date + "T" + time.slice(0, 2) + ":00";
  const query = new URLSearchParams({
    latitude: String(SITE.lat),
    longitude: String(SITE.lon),
    timezone: SITE.timezone,
    start_date: date,
    end_date: date,
    hourly: "temperature_2m,wind_speed_10m,wind_direction_10m",
    wind_speed_unit: "kmh",
    temperature_unit: "celsius",
  });
  const res = await fetch("https://api.open-meteo.com/v1/forecast?" + query, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (!res.ok) throw Error("Pronóstico no disponible para esta fecha.");
  const { hourly } = await res.json();
  const i = hourly?.time?.indexOf(hour) ?? -1;
  const tempC = hourly?.temperature_2m?.[i];
  const windKmh = hourly?.wind_speed_10m?.[i];
  const windDirection = hourly?.wind_direction_10m?.[i];
  if (
    i < 0 ||
    ![tempC, windKmh, windDirection].every(Number.isFinite) ||
    tempC < -100 ||
    tempC > 70 ||
    windKmh < 0 ||
    windKmh > 500 ||
    windDirection < 0 ||
    windDirection > 360
  ) {
    throw Error("Pronóstico incompleto.");
  }
  return { tempC, windKmh, windDirection };
}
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
