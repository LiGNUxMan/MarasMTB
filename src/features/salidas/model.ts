import { z } from "zod";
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
  published: z.boolean(),
});
export type Ride = z.infer<typeof rideSchema>;
export type RideRecord = Ride & { id: string };
export const blankRide: Ride = {
  name: "",
  date: "",
  time: "18:30",
  distanceKm: 0,
  elevationGainM: 0,
  description: "",
  published: false,
};
