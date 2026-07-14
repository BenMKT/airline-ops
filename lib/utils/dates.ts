import { differenceInMinutes, parseISO, startOfDay, endOfDay, subDays } from "date-fns";

export function computeDelayMinutes(std: string | Date, atd?: string | Date | null): number {
  if (!atd) return 0;
  const stdDate = typeof std === "string" ? parseISO(std) : std;
  const atdDate = typeof atd === "string" ? parseISO(atd) : atd;
  return Math.max(0, differenceInMinutes(atdDate, stdDate));
}

export function formatTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "—";
  // All operational times are UTC (Zulu). The trailing "Z" communicates this.
  return `${d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  })}Z`;
}

/**
 * Parses a value coming from a `datetime-local` input. Such inputs carry no
 * timezone, so the wall-clock value is interpreted as UTC (Zulu) rather than
 * the browser's local time. Values that already include a timezone offset (or
 * date-only strings) are passed through untouched.
 */
export function parseUtcDateTime(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) && !/([zZ]|[+-]\d{2}:?\d{2})$/.test(value)) {
    return new Date(`${value}Z`);
  }
  return new Date(value);
}

/**
 * Read-only airborne duration derived from wheels-up (airborne) to
 * wheels-down (touchdown), formatted as "Xh YYm". Returns "—" when either
 * timestamp is missing or the interval is invalid.
 */
export function formatAirborneDuration(
  airborne: Date | string | null | undefined,
  touchdown: Date | string | null | undefined,
): string {
  if (!airborne || !touchdown) return "—";
  const a = typeof airborne === "string" ? parseUtcDateTime(airborne) : airborne;
  const t = typeof touchdown === "string" ? parseUtcDateTime(touchdown) : touchdown;
  if (isNaN(a.getTime()) || isNaN(t.getTime())) return "—";
  const mins = differenceInMinutes(t, a);
  if (mins < 0) return "—";
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function getTodayRange() {
  const now = new Date();
  return { start: startOfDay(now), end: endOfDay(now) };
}

export function getDateRange(days: number) {
  const end = endOfDay(new Date());
  const start = startOfDay(subDays(new Date(), days));
  return { start, end };
}

export function sumTransitPax(transitPax: unknown): number {
  if (!Array.isArray(transitPax)) return 0;
  return transitPax.reduce((sum, item) => {
    if (item && typeof item === "object" && "count" in item) {
      return sum + Number((item as { count: number }).count || 0);
    }
    return sum;
  }, 0);
}
