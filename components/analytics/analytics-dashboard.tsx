"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ["#E6B800", "#14161C", "#C8102E", "#5C6370"];

type AnalyticsData = {
  delayBreakdown: { code: string; count: number; minutes: number }[];
  passengerDistribution: { business: number; economy: number; infants: number; transit: number };
  topRoutes: { route: string; count: number }[];
  otpTrend: { date: string; otp: number; total: number }[];
  rask: { avgRask: number; flights: { flight: string; rask: number }[] };
  fuelVariance: {
    avgEfficiency: number;
    flights: {
      flight: string;
      actual: number;
      departure: number;
      remaining: number;
      burned: number | null;
      optimum: number;
      variance: number;
      efficiency: number | null;
    }[];
  };
  totalFlights: number;
};

export function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState("7");
  const [station, setStation] = useState("EBB");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/analytics?days=${days}&station=${station}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((json: AnalyticsData) => {
        setData(json);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoading(false);
      });

    return () => controller.abort();
  }, [days, station]);

  function handleStationChange(value: string) {
    setLoading(true);
    setStation(value);
  }

  function handleDaysChange(value: string) {
    setLoading(true);
    setDays(value);
  }

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8 space-y-6">
        <Skeleton className="h-10 w-48 sm:w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64 sm:h-80 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const paxData = [
    { name: "Business", value: data.passengerDistribution.business },
    { name: "Economy", value: data.passengerDistribution.economy },
    { name: "Transit", value: data.passengerDistribution.transit },
    { name: "Infants", value: data.passengerDistribution.infants },
  ].filter((d) => d.value > 0);

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">Station Analytics</h1>
          <span className="section-rule" />
          <p className="text-sm text-muted-foreground mt-2">
            {data.totalFlights} flights in selected period
          </p>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <Select value={station} onValueChange={handleStationChange}>
            <SelectTrigger className="w-24 sm:w-28 border-signal/40 focus:ring-signal">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EBB">EBB</SelectItem>
            </SelectContent>
          </Select>
          <Select value={days} onValueChange={handleDaysChange}>
            <SelectTrigger className="w-28 sm:w-32 border-signal/40 focus:ring-signal">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Today</SelectItem>
              <SelectItem value="7">7 days</SelectItem>
              <SelectItem value="14">14 days</SelectItem>
              <SelectItem value="30">30 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-xl sm:text-2xl">Delay Breakdown</CardTitle>
            <CardDescription>By delay code</CardDescription>
          </CardHeader>
          <CardContent className="h-64 sm:h-72 px-2 sm:px-6">
            {data.delayBreakdown.length === 0 ? (
              <p className="text-muted-foreground text-center py-16">No delays recorded</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.delayBreakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E5EB" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="code" type="category" width={72} tick={{ fontSize: 11 }} tickFormatter={(v) => v.replace("_", " ")} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#C8102E" name="Occurrences" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-xl sm:text-2xl">Passenger Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64 sm:h-72 px-2 sm:px-6">
            {paxData.length === 0 ? (
              <p className="text-muted-foreground text-center py-16">No passenger data</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paxData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {paxData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-xl sm:text-2xl">Top Routes</CardTitle>
          </CardHeader>
          <CardContent className="h-64 sm:h-72 px-2 sm:px-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topRoutes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E5EB" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="route" type="category" width={80} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#E6B800" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-xl sm:text-2xl">On-Time Performance Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-64 sm:h-72 px-2 sm:px-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.otpTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E5EB" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="otp" stroke="#14161C" strokeWidth={2} dot={{ fill: "#E6B800" }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-xl sm:text-2xl">RASK (Estimated)</CardTitle>
            <CardDescription>Avg: ${data.rask.avgRask.toFixed(4)} — demo estimates only</CardDescription>
          </CardHeader>
          <CardContent className="h-64 sm:h-72 px-2 sm:px-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.rask.flights}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E5EB" />
                <XAxis dataKey="flight" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`$${Number(v).toFixed(4)}`, "RASK"]} />
                <Bar dataKey="rask" fill="#14161C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-muted-foreground mt-2 px-2 sm:px-0">
              Estimates for demo; connect revenue management for production figures.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-xl sm:text-2xl">Fuel: Block FOB vs Actual Burn</CardTitle>
            <CardDescription>
              Avg true efficiency: {data.fuelVariance.avgEfficiency.toFixed(2)} L/km — burn = departure fuel − arrival fuel
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64 sm:h-72 px-2 sm:px-6">
            {data.fuelVariance.flights.length === 0 ? (
              <p className="text-muted-foreground text-center py-16">No fuel data</p>
            ) : (
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={data.fuelVariance.flights}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E5EB" />
                  <XAxis dataKey="flight" tick={{ fontSize: 11 }} />
                  <YAxis unit=" L" width={60} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v, name) => [`${Number(v).toLocaleString()} L`, name]} />
                  <Legend />
                  <Bar dataKey="departure" fill="#E6B800" radius={[4, 4, 0, 0]} name="Block FOB" />
                  <Bar dataKey="burned" fill="#C8102E" radius={[4, 4, 0, 0]} name="Burned" />
                </BarChart>
              </ResponsiveContainer>
            )}
            <p className="text-xs text-muted-foreground mt-1 px-2 sm:px-0">
              Enter block fuel &amp; fuel remaining on arrival to unlock actual burn &amp; true L/km efficiency.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
