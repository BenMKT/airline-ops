import type { DelayCode, FlightOperation } from "@prisma/client";
import { startOfDay, endOfDay, eachDayOfInterval, format } from "date-fns";
import { listFlights } from "@/lib/data/repository";
import {
  estimateRask,
  optimumFuelLitres,
  fuelVariancePercent,
  fuelBurnLitres,
  fuelEfficiencyPerKm,
} from "@/lib/analytics/constants";
import { sumTransitPax } from "@/lib/utils/dates";

export type AnalyticsFilters = {
  station?: string;
  startDate: Date;
  endDate: Date;
};

export async function getFlightsForAnalytics(filters: AnalyticsFilters) {
  return listFlights({
    station: filters.station,
    dateGte: startOfDay(filters.startDate),
    dateLte: endOfDay(filters.endDate),
    orderBy: "date_asc",
  });
}

export function aggregateDelayBreakdown(flights: FlightOperation[]) {
  const counts: Record<string, number> = {};
  const minutes: Record<string, number> = {};

  for (const flight of flights) {
    for (const code of flight.delayCodes) {
      counts[code] = (counts[code] || 0) + 1;
      minutes[code] = (minutes[code] || 0) + flight.delayMinutes;
    }
  }

  return Object.keys(counts).map((code) => ({
    code,
    count: counts[code],
    minutes: minutes[code],
  }));
}

export function aggregatePassengerDistribution(flights: FlightOperation[]) {
  return flights.reduce(
    (acc, f) => ({
      business: acc.business + f.businessPax,
      economy: acc.economy + f.economyPax,
      infants: acc.infants + f.infantPax,
      transit: acc.transit + sumTransitPax(f.transitPax),
    }),
    { business: 0, economy: 0, infants: 0, transit: 0 }
  );
}

export function aggregateTopRoutes(flights: FlightOperation[]) {
  const routes: Record<string, number> = {};
  for (const f of flights) {
    const key = `${f.origin}→${f.destination}`;
    routes[key] = (routes[key] || 0) + 1;
  }
  return Object.entries(routes)
    .map(([route, count]) => ({ route, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

/** Top routes by total cargo weight (kg) in the selected period. */
export function aggregateTopCargoRoutes(flights: FlightOperation[]) {
  type Acc = {
    kg: number;
    flights: number;
    commodities: Record<string, number>;
  };
  const routes: Record<string, Acc> = {};

  for (const f of flights) {
    const kg = f.cargoWeightKg || 0;
    if (kg <= 0) continue;
    const key = `${f.origin}→${f.destination}`;
    if (!routes[key]) routes[key] = { kg: 0, flights: 0, commodities: {} };
    routes[key].kg += kg;
    routes[key].flights += 1;
    const commodity = (f.cargoDescription || "Unspecified").trim() || "Unspecified";
    routes[key].commodities[commodity] = (routes[key].commodities[commodity] || 0) + 1;
  }

  return Object.entries(routes)
    .map(([route, acc]) => {
      const topCommodity =
        Object.entries(acc.commodities).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Unspecified";
      return {
        route,
        kg: Math.round(acc.kg),
        flights: acc.flights,
        topCommodity,
      };
    })
    .sort((a, b) => b.kg - a.kg)
    .slice(0, 8);
}

export function aggregateOtpTrend(flights: FlightOperation[], start: Date, end: Date) {
  const days = eachDayOfInterval({ start: startOfDay(start), end: startOfDay(end) });
  return days.map((day) => {
    const dayFlights = flights.filter(
      (f) => startOfDay(f.date).getTime() === startOfDay(day).getTime()
    );
    const total = dayFlights.length;
    const onTime = dayFlights.filter((f) => f.delayMinutes === 0).length;
    return {
      date: format(day, "MMM d"),
      otp: total > 0 ? Math.round((onTime / total) * 100) : 0,
      total,
    };
  });
}

export function aggregateRask(flights: FlightOperation[]) {
  const withDistance = flights.filter((f) => f.distanceKm && f.distanceKm > 0);
  if (withDistance.length === 0) return { avgRask: 0, flights: [] as { flight: string; rask: number }[] };

  const items = withDistance.map((f) => ({
    flight: f.flightNumber,
    rask: estimateRask(f.businessPax, f.economyPax, f.distanceKm!),
  }));

  const avgRask = items.reduce((s, i) => s + i.rask, 0) / items.length;
  return { avgRask, flights: items.sort((a, b) => b.rask - a.rask).slice(0, 5) };
}

export function aggregateFuelVariance(flights: FlightOperation[]) {
  const withDistance = flights.filter((f) => f.distanceKm && f.distanceKm > 0);

  const items = withDistance.map((f) => {
    const optimum = optimumFuelLitres(f.distanceKm!);
    // True burn = block fuel (departure FOB) − fuel remaining on arrival.
    const departure = f.blockFuelLitres;
    // Only flights with both block fuel and a valid remaining figure yield a
    // meaningful burn/efficiency figure.
    const hasBurn = departure > 0 && f.fuelRemainingLitres > 0 && f.fuelRemainingLitres < departure;
    const burned = hasBurn ? fuelBurnLitres(departure, f.fuelRemainingLitres) : null;
    const efficiency = burned !== null ? fuelEfficiencyPerKm(burned, f.distanceKm!) : null;
    return {
      flight: f.flightNumber,
      actual: f.fuelUpliftedLitres,
      departure,
      remaining: f.fuelRemainingLitres,
      burned,
      optimum,
      variance: fuelVariancePercent(f.fuelUpliftedLitres, optimum),
      efficiency,
    };
  });

  const efficiencies = items
    .map((i) => i.efficiency)
    .filter((e): e is number => e !== null && e > 0);
  const avgEfficiency =
    efficiencies.length > 0
      ? efficiencies.reduce((s, e) => s + e, 0) / efficiencies.length
      : 0;

  return { avgEfficiency, flights: items.slice(0, 8) };
}

export async function getDashboardStats(station?: string) {
  const flights = await listFlights({
    station,
    dateGte: startOfDay(new Date()),
    dateLte: endOfDay(new Date()),
  });

  const total = flights.length;
  const delayed = flights.filter((f) => f.delayMinutes > 0).length;
  const onTime = total - delayed;
  const totalPassengers = flights.reduce(
    (s, f) =>
      s + f.businessPax + f.economyPax + f.infantPax + sumTransitPax(f.transitPax),
    0
  );
  const avgDelay =
    delayed > 0
      ? Math.round(
          flights.filter((f) => f.delayMinutes > 0).reduce((s, f) => s + f.delayMinutes, 0) /
            delayed
        )
      : 0;
  const totalBags = flights.reduce((s, f) => s + f.totalBags, 0);
  const totalFuel = flights.reduce((s, f) => s + f.fuelUpliftedLitres, 0);

  return {
    total,
    onTime,
    delayed,
    onTimePct: total > 0 ? Math.round((onTime / total) * 100) : 0,
    totalPassengers,
    avgDelay,
    totalBags,
    totalFuel,
  };
}

export const DELAY_CODE_LABELS: Record<DelayCode, string> = {
  WEATHER: "Weather",
  TECHNICAL: "Technical",
  CREW: "Crew",
  ATC: "ATC",
  SECURITY: "Security",
  OTHER: "Other",
};
