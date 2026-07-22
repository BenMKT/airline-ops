import type { SafetyReportType, SafetySeverity } from "@prisma/client";
import {
  AlertTriangle,
  Eye,
  Gauge,
  Package,
  ShieldAlert,
  Truck,
  type LucideIcon,
} from "lucide-react";

export type SafetyFormMeta = {
  type: SafetyReportType;
  label: string;
  shortLabel: string;
  description: string;
  minutes: string;
  icon: LucideIcon;
  accent: string;
};

export const SAFETY_FORM_CATALOG: SafetyFormMeta[] = [
  {
    type: "INCIDENT",
    label: "Incident / Accident Report",
    shortLabel: "Incident",
    description: "Injury, aircraft or GSE damage, or serious airside occurrence",
    minutes: "~5 min",
    icon: ShieldAlert,
    accent: "border-l-alert text-alert",
  },
  {
    type: "HAZARD",
    label: "Hazard Report",
    shortLabel: "Hazard",
    description: "Unsafe condition or practice before it becomes an incident",
    minutes: "~3 min",
    icon: AlertTriangle,
    accent: "border-l-signal text-signal-fg",
  },
  {
    type: "NEAR_MISS",
    label: "Near-Miss / Close Call",
    shortLabel: "Near-miss",
    description: "Voluntary just-culture report of a close call with no harm",
    minutes: "~3 min",
    icon: Eye,
    accent: "border-l-ink text-ink",
  },
  {
    type: "SPI",
    label: "SPI Data Entry",
    shortLabel: "SPI",
    description: "Safety Performance Indicator value for the selected period",
    minutes: "~2 min",
    icon: Gauge,
    accent: "border-l-signal text-ink",
  },
  {
    type: "RAMP_GSE",
    label: "Ramp / GSE Event",
    shortLabel: "Ramp/GSE",
    description: "Pushback, loader, fueling, or other ramp equipment event",
    minutes: "~4 min",
    icon: Truck,
    accent: "border-l-ink-soft text-ink",
  },
  {
    type: "DANGEROUS_GOODS",
    label: "Dangerous Goods Occurrence",
    shortLabel: "DG",
    description: "Declared or undeclared DG handling occurrence on the ramp",
    minutes: "~4 min",
    icon: Package,
    accent: "border-l-alert text-alert",
  },
];

export const SAFETY_TYPE_LABELS: Record<SafetyReportType, string> = {
  INCIDENT: "Incident",
  HAZARD: "Hazard",
  NEAR_MISS: "Near-miss",
  SPI: "SPI",
  RAMP_GSE: "Ramp/GSE",
  DANGEROUS_GOODS: "Dangerous goods",
};

export const SAFETY_TYPE_COLORS: Record<SafetyReportType, string> = {
  INCIDENT: "#C8102E",
  HAZARD: "#E6B800",
  NEAR_MISS: "#14161C",
  SPI: "#5C6370",
  RAMP_GSE: "#2A2E38",
  DANGEROUS_GOODS: "#9F1239",
};

export const SAFETY_SEVERITY_LABELS: Record<SafetySeverity, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

export const SAFETY_REPORT_TYPES = SAFETY_FORM_CATALOG.map((f) => f.type);
