import { z } from "zod";

export const PlaceSchema = z.object({
  name: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  timezone: z.string().default("Asia/Kolkata"),
});
export type Place = z.infer<typeof PlaceSchema>;

export const AirHourSchema = z.object({
  pm25: z.number().nullable(),
  pm10: z.number().nullable(),
});
export type AirHour = z.infer<typeof AirHourSchema>;

export const AirSeriesSchema = z.object({
  hours: z.array(AirHourSchema),
  startUtc: z.string(),
  source: z.enum(["api", "sample", "manual"]),
  fetchedAt: z.number().optional(),
});
export type AirSeries = z.infer<typeof AirSeriesSchema>;

export const CalibrationSchema = z
  .object({
    pm25: z.number().min(1).max(2000),
    timestamp: z.number(),
  })
  .nullable();
export type Calibration = z.infer<typeof CalibrationSchema>;
