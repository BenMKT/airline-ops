import { z } from "zod";

export const safetyReportTypeEnum = z.enum([
  "INCIDENT",
  "HAZARD",
  "NEAR_MISS",
  "SPI",
  "RAMP_GSE",
  "DANGEROUS_GOODS",
]);

export const safetySeverityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);

export const safetyReportStatusEnum = z.enum([
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "CLOSED",
]);

export const safetyReportSchema = z.object({
  type: safetyReportTypeEnum,
  station: z.string().length(3, "Use 3-letter station code"),
  severity: safetySeverityEnum.optional().nullable(),
  title: z.string().min(3).max(200),
  summary: z.string().min(10).max(5000),
  flightNumber: z.string().max(10).optional().nullable(),
  location: z.string().max(120).optional().nullable(),
  occurredAt: z.string().optional().nullable(),
  status: safetyReportStatusEnum.optional().default("SUBMITTED"),
  // Type-specific extras stored in payload JSON
  immediateAction: z.string().max(2000).optional().nullable(),
  personsInvolved: z.string().max(500).optional().nullable(),
  equipmentInvolved: z.string().max(500).optional().nullable(),
  weatherConditions: z.string().max(200).optional().nullable(),
  spiIndicator: z.string().max(120).optional().nullable(),
  spiPeriod: z.string().max(40).optional().nullable(),
  spiValue: z.coerce.number().optional().nullable(),
  spiTarget: z.coerce.number().optional().nullable(),
  dgClass: z.string().max(80).optional().nullable(),
});

export type SafetyReportInput = z.infer<typeof safetyReportSchema>;
