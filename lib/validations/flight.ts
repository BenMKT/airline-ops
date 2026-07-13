import { z } from "zod";

export const delayCodeEnum = z.enum([
  "WEATHER",
  "TECHNICAL",
  "CREW",
  "ATC",
  "SECURITY",
  "OTHER",
]);

export const transitPaxSchema = z.object({
  destination: z.string().length(3, "Use 3-letter IATA code"),
  count: z.coerce.number().int().min(0),
});

export const flightDocumentSchema = z.object({
  name: z.string().min(1),
  type: z.string().default("application/octet-stream"),
  size: z.number().int().min(0).default(0),
  url: z.string().min(1), // data URL or hosted URL
});

export type FlightDocument = z.infer<typeof flightDocumentSchema>;

export const flightOperationSchema = z.object({
  flightNumber: z.string().min(2).max(10),
  date: z.string().min(1),
  station: z.string().length(3),
  std: z.string().min(1),
  atd: z.string().optional().nullable(),
  airborneTime: z.string().optional().nullable(),
  touchdown: z.string().optional().nullable(),
  ata: z.string().optional().nullable(),
  origin: z.string().length(3),
  destination: z.string().length(3),
  distanceKm: z.coerce.number().min(0).optional().nullable(),
  businessPax: z.coerce.number().int().min(0).default(0),
  economyPax: z.coerce.number().int().min(0).default(0),
  infantPax: z.coerce.number().int().min(0).default(0),
  transitPax: z.array(transitPaxSchema).default([]),
  delayCodes: z.array(delayCodeEnum).default([]),
  delayNarrative: z.string().optional().nullable(),
  supplementaryInfo: z.string().optional().nullable(),
  totalBags: z.coerce.number().int().min(0).default(0),
  totalBagsWeightKg: z.coerce.number().min(0).default(0),
  fuelUpliftedLitres: z.coerce.number().min(0).default(0),
  blockFuelLitres: z.coerce.number().min(0).default(0),
  fuelRemainingLitres: z.coerce.number().min(0).default(0),
  cargoDescription: z.string().optional().nullable(),
  cargoWeightKg: z.coerce.number().min(0).default(0),
  documents: z.array(flightDocumentSchema).default([]),
});

export type FlightOperationInput = z.infer<typeof flightOperationSchema>;

export const notificationSchema = z.object({
  title: z.string().min(3).max(200),
  body: z.string().min(10),
  priority: z.enum(["INFO", "URGENT"]),
  targetRole: z.enum(["GROUND_OPS_MANAGER", "STATION_AGENT", "ANALYST"]).optional().nullable(),
});

export type NotificationInput = z.infer<typeof notificationSchema>;
