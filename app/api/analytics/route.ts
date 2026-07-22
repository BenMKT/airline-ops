import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { parseISO, startOfDay, endOfDay, subDays } from "date-fns";
import {
  getFlightsForAnalytics,
  aggregateDelayBreakdown,
  aggregatePassengerDistribution,
  aggregateTopRoutes,
  aggregateTopCargoRoutes,
  aggregateOtpTrend,
  aggregateRask,
  aggregateFuelVariance,
} from "@/lib/analytics/queries";
import { aggregateSafetyByStation } from "@/lib/data/repository";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const station = searchParams.get("station") || undefined;
  const days = parseInt(searchParams.get("days") || "7", 10);
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");

  const endDate = endParam ? endOfDay(parseISO(endParam)) : endOfDay(new Date());
  const startDate = startParam
    ? startOfDay(parseISO(startParam))
    : startOfDay(subDays(endDate, days));

  const flights = await getFlightsForAnalytics({ station, startDate, endDate });
  const safetyByStation = await aggregateSafetyByStation({
    dateGte: startDate,
    dateLte: endDate,
  });

  return NextResponse.json({
    delayBreakdown: aggregateDelayBreakdown(flights),
    passengerDistribution: aggregatePassengerDistribution(flights),
    topRoutes: aggregateTopRoutes(flights),
    topCargoRoutes: aggregateTopCargoRoutes(flights),
    otpTrend: aggregateOtpTrend(flights, startDate, endDate),
    rask: aggregateRask(flights),
    fuelVariance: aggregateFuelVariance(flights),
    safetyByStation,
    totalFlights: flights.length,
  });
}
