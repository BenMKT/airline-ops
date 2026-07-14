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

const COLORS = ["#FCDC00", "#000000", "#D2122E", "#71717a"];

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
    setLoading(true);
    fetch(`/api/analytics?days=${days}&station=${station}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [days, station]);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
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
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Station Analytics</h1>
          <p className="text-muted-foreground">{data.totalFlights} flights in selected period</p>
        </div>
        <div className="flex gap-3">
          <Select value={station} onValueChange={setStation}>
            <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="EBB">EBB</SelectItem>
            </SelectContent>
          </Select>
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Today</SelectItem>
              <SelectItem value="7">7 days</SelectItem>
              <SelectItem value="14">14 days</SelectItem>
              <SelectItem value="30">30 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Delay Breakdown</CardTitle>
            <CardDescription>By delay code</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {data.delayBreakdown.length === 0 ? (
              <p className="text-muted-foreground text-center py-16">No delays recorded</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.delayBreakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="code" type="category" width={80} tickFormatter={(v) => v.replace("_", " ")} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#D2122E" name="Occurrences" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Passenger Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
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
          <CardHeader>
            <CardTitle>Top Routes</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topRoutes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="route" type="category" width={90} />
                <Tooltip />
                <Bar dataKey="count" fill="#FCDC00" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>On-Time Performance Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.otpTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Line type="monotone" dataKey="otp" stroke="#000000" strokeWidth={2} dot={{ fill: "#FCDC00" }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>RASK (Estimated)</CardTitle>
            <CardDescription>Avg: ${data.rask.avgRask.toFixed(4)} — demo estimates only</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.rask.flights}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="flight" />
                <YAxis />
                <Tooltip formatter={(v) => [`$${Number(v).toFixed(4)}`, "RASK"]} />
                <Bar dataKey="rask" fill="#000000" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-muted-foreground mt-2">
              Estimates for demo; connect revenue management for production figures.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fuel: Block FOB vs Actual Burn</CardTitle>
            <CardDescription>
              Avg true efficiency: {data.fuelVariance.avgEfficiency.toFixed(2)} L/km — burn = departure fuel − arrival fuel
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {data.fuelVariance.flights.length === 0 ? (
              <p className="text-muted-foreground text-center py-16">No fuel data</p>
            ) : (
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={data.fuelVariance.flights}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="flight" />
                  <YAxis unit=" L" width={70} />
                  <Tooltip formatter={(v, name) => [`${Number(v).toLocaleString()} L`, name]} />
                  <Legend />
                  <Bar dataKey="departure" fill="#FCDC00" radius={[4, 4, 0, 0]} name="Block FOB" />
                  <Bar dataKey="burned" fill="#D2122E" radius={[4, 4, 0, 0]} name="Burned" />
                </BarChart>
              </ResponsiveContainer>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Enter block fuel &amp; fuel remaining on arrival to unlock actual burn &amp; true L/km efficiency.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
