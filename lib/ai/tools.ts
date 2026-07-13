import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { listFlights, getLatestFlightByNumber } from "@/lib/data/repository";
import { startOfDay, endOfDay, subDays } from "date-fns";
import {
  aggregateDelayBreakdown,
  aggregatePassengerDistribution,
  aggregateTopRoutes,
  getDashboardStats,
  DELAY_CODE_LABELS,
} from "@/lib/analytics/queries";
import { sumTransitPax } from "@/lib/utils/dates";
import { tavily } from "@tavily/core";

const tvly = process.env.TAVILY_API_KEY ? tavily({ apiKey: process.env.TAVILY_API_KEY }) : null;

export const queryFlightsTool = tool(
  async ({ station, days, delayedOnly, flightNumber }) => {
    const end = endOfDay(new Date());
    const start = startOfDay(subDays(end, days ?? 7));

    const flights = await listFlights({
      station: station || undefined,
      flightNumberContains: flightNumber || undefined,
      dateGte: start,
      dateLte: end,
      delayedOnly,
      orderBy: "std_desc",
      take: 20,
    });

    return JSON.stringify(
      flights.map((f) => ({
        flight: f.flightNumber,
        date: f.date.toISOString().split("T")[0],
        route: `${f.origin}→${f.destination}`,
        station: f.station,
        delayMinutes: f.delayMinutes,
        delayCodes: f.delayCodes.map((c) => DELAY_CODE_LABELS[c]),
        passengers: f.businessPax + f.economyPax + f.infantPax + sumTransitPax(f.transitPax),
      }))
    );
  },
  {
    name: "query_flights",
    description: "Query flight operations from the database by station, date range, delay status, or flight number",
    schema: z.object({
      station: z.string().optional().describe("3-letter station code e.g. EBB"),
      days: z.number().optional().describe("Look back N days from today, default 7"),
      delayedOnly: z.boolean().optional().describe("Only return delayed flights"),
      flightNumber: z.string().optional().describe("Filter by flight number"),
    }),
  }
);

export const getStationAnalyticsTool = tool(
  async ({ station, days }) => {
    const end = endOfDay(new Date());
    const start = startOfDay(subDays(end, days ?? 7));

    const flights = await listFlights({
      station: station || undefined,
      dateGte: start,
      dateLte: end,
      orderBy: "date_asc",
    });

    const stats = await getDashboardStats(station);
    return JSON.stringify({
      todayStats: stats,
      delayBreakdown: aggregateDelayBreakdown(flights),
      passengers: aggregatePassengerDistribution(flights),
      topRoutes: aggregateTopRoutes(flights),
      totalFlights: flights.length,
    });
  },
  {
    name: "get_station_analytics",
    description: "Get aggregated station analytics including delays, passengers, and routes",
    schema: z.object({
      station: z.string().optional(),
      days: z.number().optional(),
    }),
  }
);

export const getFlightByNumberTool = tool(
  async ({ flightNumber }) => {
    const flight = await getLatestFlightByNumber(flightNumber);
    if (!flight) return JSON.stringify({ error: "Flight not found" });
    return JSON.stringify({
      ...flight,
      transitPax: flight.transitPax,
      delayCodes: flight.delayCodes.map((c) => DELAY_CODE_LABELS[c]),
    });
  },
  {
    name: "get_flight_by_number",
    description: "Get detailed info for a specific flight number",
    schema: z.object({
      flightNumber: z.string().describe("Flight number e.g. UR202"),
    }),
  }
);

export const searchWebTool = tool(
  async ({ query }) => {
    if (!tvly) {
      return JSON.stringify({ error: "Web search not configured. Set TAVILY_API_KEY." });
    }
    const results = await tvly.search(query, { maxResults: 5 });
    return JSON.stringify(
      results.results.map((r) => ({ title: r.title, url: r.url, content: r.content?.slice(0, 500) }))
    );
  },
  {
    name: "search_web",
    description: "Search the internet for external aviation info like weather, NOTAMs, industry news",
    schema: z.object({
      query: z.string().describe("Search query"),
    }),
  }
);

export const aiTools = [queryFlightsTool, getStationAnalyticsTool, getFlightByNumberTool, searchWebTool];
