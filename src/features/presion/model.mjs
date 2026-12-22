// Los topes son límites internos del modelo, no certificaciones de fabricante.
export function pressureRange(raw, min, max, margin) {
  if (
    ![raw, min, max, margin].every(Number.isFinite) ||
    min > max ||
    margin < 0
  )
    throw Error("Parámetros de presión inválidos");
  const lower = Math.ceil(min),
    upper = Math.floor(max);
  if (lower > upper)
    throw Error("No hay presión entera válida dentro del intervalo");
  const value = Math.min(upper, Math.max(lower, Math.round(raw)));
  return {
    value,
    min: Math.max(lower, Math.floor(value - margin)),
    max: Math.min(upper, Math.ceil(value + margin)),
  };
}
export function calculatePressureModel(state, cfg) {
  const total = state.riderWeight + state.bikeWeight,
    frontLoad = total * state.frontRatio,
    rearLoad = total - frontLoad;
  const w = state.tireMm,
    factor =
      (state.system === "tubeless" ? 0.93 : 1.07) *
      (cfg.terrains.find((t) => t.id === state.terrainId) || cfg.terrains[1])
        .factor;
  const dynamicMin = Math.max(
      cfg.minSafePsi,
      (950 / w) * (state.system === "tubeless" ? 0.88 : 1.02),
    ),
    dynamicMax = Math.min(cfg.maxSafePsi, 3450 / w);
  const margin = state.bikeType === "road" ? 3 : 1.5;
  const front = pressureRange(
    ((272 * frontLoad) / Math.pow(w, 1.56)) * factor,
    dynamicMin,
    dynamicMax,
    margin,
  );
  const rear = pressureRange(
    ((272 * rearLoad) / Math.pow(w, 1.56)) * factor,
    Math.min(dynamicMax, dynamicMin * 1.05),
    dynamicMax,
    margin,
  );
  return {
    frontPsi: front.value,
    frontBar: +(front.value * 0.0689476).toFixed(2),
    frontMin: front.min,
    frontMax: front.max,
    rearPsi: rear.value,
    rearBar: +(rear.value * 0.0689476).toFixed(2),
    rearMin: rear.min,
    rearMax: rear.max,
    frontLoadKg: +frontLoad.toFixed(1),
    rearLoadKg: +rearLoad.toFixed(1),
    minSafe: +dynamicMin.toFixed(1),
    maxSafe: +dynamicMax.toFixed(1),
  };
}
