import { z } from "zod";
import { localParts } from "../horarios/calendar.mjs";

export const meetingPoint =
  "Los Arcos Romanos · Parque Central · Neuquén Capital";
export const bring =
  "Hidratación, nutrición, elementos de seguridad (casco, anteojos, guantes y luces), herramientas, parches y repuestos.";
export const tolerance = "10 min";
export const clearWeather = {
  tempC: null,
  windKmh: null,
  windDirection: null,
  forecast: false,
};
export const imageUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return value.startsWith("https://") && !url.username && !url.password;
    } catch {
      return false;
    }
  });

export const rideSchema = z.object({
  name: z.string().trim().min(1).max(100),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((s) => {
      const d = new Date(s + "T12:00Z");
      return Number.isFinite(+d) && d.toISOString().slice(0, 10) === s;
    }),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  distanceKm: z.number().nonnegative().max(1000),
  elevationGainM: z.number().nonnegative().max(20000),
  description: z.string().max(2000),
  meetingOverride: z.string().trim().max(180).default(""),
  bike: z.enum(["GVL", "MTB"]).nullable().default(null),
  difficulty: z
    .union([z.number().int().min(1).max(5), z.literal("extreme")])
    .nullable()
    .default(null),
  imageUrl: imageUrlSchema.default(""),
  imageKey: z.uuid().nullable().default(null),
  tempC: z.number().min(-100).max(70).nullable().default(null),
  windKmh: z.number().min(0).max(500).nullable().default(null),
  windDirection: z.number().min(0).max(360).nullable().default(null),
  forecast: z.boolean().default(false),
  published: z.boolean(),
  publishAt: z.number().int().nonnegative().nullable().default(null),
});
export type Ride = z.infer<typeof rideSchema>;
export type RideRecord = Ride & { id: string };

export function blankRide(now = new Date()): Ride {
  const { year, month, day } = localParts(now);
  return {
    name: "",
    date: new Date(Date.UTC(year, month - 1, day + 1))
      .toISOString()
      .slice(0, 10),
    time: "18:00",
    distanceKm: 0,
    elevationGainM: 0,
    description: "",
    meetingOverride: "",
    bike: "MTB",
    difficulty: 1,
    imageUrl: "",
    imageKey: null,
    ...clearWeather,
    published: false,
    publishAt: null,
  };
}

export function publicationState(ride: Ride, now = Date.now()) {
  if (ride.published) return "live";
  if (ride.publishAt === null) return "draft";
  return ride.publishAt <= now ? "live" : "scheduled";
}

// datetime-local carries no offset. Use Neuquén time even on devices abroad.
export function publicationInput(ms: number) {
  const { year, month, day, minutes } = localParts(new Date(ms));
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    year +
    "-" +
    pad(month) +
    "-" +
    pad(day) +
    "T" +
    pad(Math.floor(minutes / 60)) +
    ":" +
    pad(minutes % 60)
  );
}

export function publicationLabel(ms: number) {
  const [date, time] = publicationInput(ms).split("T");
  return date.split("-").reverse().join("/") + " a las " + time + " hs";
}

export function publicationTime(value: string) {
  const ms = Date.parse(value + ":00-03:00");
  return Number.isFinite(ms) && publicationInput(ms) === value ? ms : null;
}

export function difficultyLabel(value: Ride["difficulty"]) {
  return value === "extreme" ? "Extrema" : "🚴‍♂️".repeat(value ?? 0);
}

export function weatherLabel(ride: Ride) {
  const { tempC, windKmh, windDirection } = ride;
  const parts = [];
  if (tempC !== null) parts.push(tempC + " °C");
  const wind = [];
  if (windKmh !== null) wind.push(windKmh + " km/h");
  if (windDirection !== null) {
    const compass = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
    wind.push(
      "(" +
        compass[Math.round(windDirection / 45) % 8] +
        " · " +
        windDirection +
        "°)",
    );
  }
  if (wind.length) parts.push("Viento " + wind.join(" "));
  return parts.join(" · ");
}

export function rideText(ride: Ride) {
  const weather = weatherLabel(ride);
  const source = ride.forecast
    ? " (Open-Meteo, Neuquén Capital, " + ride.time.slice(0, 2) + ":00 hs)"
    : "";
  return [
    "Datos de la salida",
    "Fecha: " +
      ride.date.split("-").reverse().join("/") +
      " · Hora: " +
      ride.time +
      " hs",
    "Lugar: " + ride.name.trim(),
    weather && "Clima: " + weather + source,
    "Distancia: " + ride.distanceKm.toLocaleString("es-AR") + " km (aprox.)",
    "Desnivel: +" + ride.elevationGainM + " m",
    "Dificultad: " + difficultyLabel(ride.difficulty) + " " + (ride.bike ?? ""),
    ride.description.trim(),
    "Punto de encuentro: " + (ride.meetingOverride || meetingPoint),
    "Tiempo de tolerancia: " + tolerance,
    "Llevar: " + bring,
  ]
    .filter(Boolean)
    .join("\n");
}
