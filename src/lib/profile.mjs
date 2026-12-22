import { z } from "zod";
export const PROFILE_KEY = "marasmtb.profile.v1";
const pressureSettings = z.object({
  frontRatio: z.number().min(0.4).max(0.6),
  tireLabel: z.string().max(20),
  system: z.enum(["tubeless", "tube"]),
  terrainId: z.string().max(40),
});
const bikeSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(80),
  type: z.enum(["mtb", "gravel", "road"]),
  weightKg: z.number().min(6.5).max(22),
  pressure: pressureSettings.optional(),
});
export const profileSchema = z
  .object({
    schemaVersion: z.literal(1),
    riderWeightKg: z.number().min(45).max(140),
    activeBikeId: z.string().min(1),
    bikes: z.array(bikeSchema).min(1).max(30),
  })
  .superRefine((v, ctx) => {
    if (
      !v.bikes.some((b) => b.id === v.activeBikeId) ||
      new Set(v.bikes.map((b) => b.id)).size !== v.bikes.length
    )
      ctx.addIssue({
        code: "custom",
        message: "Bicicletas o bicicleta activa inválidas",
      });
  });
export function defaultProfile() {
  return {
    schemaVersion: 1,
    riderWeightKg: 78,
    activeBikeId: "bike-1",
    bikes: [
      { id: "bike-1", name: "Mi bicicleta", type: "mtb", weightKg: 12.5 },
    ],
  };
}
export function validateProfile(data) {
  return profileSchema.parse(data);
}
export function parseProfile(text) {
  return validateProfile(JSON.parse(text));
}
export function activeBike(profile) {
  return profile.bikes.find((b) => b.id === profile.activeBikeId);
}
export function readProfile() {
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    if (data) return parseProfile(data);
    const p = defaultProfile(),
      pressure = JSON.parse(
        localStorage.getItem("marasmtb_presion_prefs_v2") || "null",
      ),
      wind = JSON.parse(
        localStorage.getItem("marasmtb_viento_pendiente_prefs_v1") || "null",
      );
    const type = pressure?.bikeType,
      legacyBike = pressure?.bikes?.[type] ?? pressure;
    if (["mtb", "gravel", "road"].includes(type)) p.bikes[0].type = type;
    p.riderWeightKg = pressure?.riderWeight ?? wind?.rider ?? p.riderWeightKg;
    p.bikes[0].weightKg =
      legacyBike?.bikeWeight ?? wind?.bike ?? p.bikes[0].weightKg;
    const settings = pressureSettings.safeParse(legacyBike);
    if (settings.success) p.bikes[0].pressure = settings.data;
    return validateProfile(p);
  } catch {
    return validateProfile(defaultProfile());
  }
}
export function saveProfile(profile) {
  const validated = validateProfile(profile);
  localStorage.setItem(PROFILE_KEY, JSON.stringify(validated));
  return validated;
}
export function updateSharedWeights(
  riderWeightKg,
  bikeWeightKg,
  bikeType,
  pressure,
) {
  try {
    const p = readProfile(),
      active = activeBike(p);
    if (
      Number.isFinite(riderWeightKg) &&
      riderWeightKg >= 45 &&
      riderWeightKg <= 140
    )
      p.riderWeightKg = riderWeightKg;
    if (
      active &&
      (!bikeType || active.type === bikeType) &&
      Number.isFinite(bikeWeightKg) &&
      bikeWeightKg >= 6.5 &&
      bikeWeightKg <= 22
    )
      active.weightKg = bikeWeightKg;
    if (active && bikeType === active.type && pressure) {
      const settings = pressureSettings.safeParse(pressure);
      if (settings.success) active.pressure = settings.data;
    }
    saveProfile(p);
  } catch {
    /* el cálculo debe funcionar aunque el navegador bloquee almacenamiento */
  }
}
