export function numberOr(value, fallback) {
  const x =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  return Number.isFinite(x) ? x : fallback;
}
export function computeAirDensityFromAtmos(pHpa, tempC) {
  if (
    !Number.isFinite(pHpa) ||
    pHpa <= 0 ||
    !Number.isFinite(tempC) ||
    tempC <= -273.15
  )
    throw Error("Presión o temperatura inválidas");
  return (pHpa * 100) / (287.05 * (tempC + 273.15));
}
