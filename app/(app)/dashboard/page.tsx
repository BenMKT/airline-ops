import Link from "next/link";
import { Suspense } from "react";
import { listFlights } from "@/lib/data/repository";
import { getDashboardStats } from "@/lib/analytics/queries";
import { startOfDay, endOfDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plane,
  Clock,
  Users,
  Luggage,
  Fuel,
  Radar,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { RecentFlightsList } from "@/components/flights/recent-flights-list";
import { Skeleton } from "@/components/ui/skeleton";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const stats = await getDashboardStats();
  const today = new Date();
  const flights = await listFlights({
    dateGte: startOfDay(today),
    dateLte: endOfDay(today),
    orderBy: "std_desc",
    take: 10,
  });

  const serializedFlights = flights.map((f) => ({
    id: f.id,
    flightNumber: f.flightNumber,
    origin: f.origin,
    destination: f.destination,
    std: f.std.toISOString(),
    atd: f.atd?.toISOString() ?? null,
    delayMinutes: f.delayMinutes,
    delayCodes: f.delayCodes,
  }));

  const kpis = [
    { label: "Flights Today", value: stats.total, icon: Plane, accent: "border-l-ug-yellow" },
    { label: "On-Time", value: `${stats.onTime} (${stats.onTimePct}%)`, icon: TrendingUp, accent: "border-l-emerald-500" },
    { label: "Delayed", value: stats.delayed, icon: AlertTriangle, accent: "border-l-ug-red" },
    { label: "Passengers", value: stats.totalPassengers.toLocaleString(), icon: Users, accent: "border-l-ug-yellow" },
    { label: "Avg Delay", value: `${stats.avgDelay} min`, icon: Clock, accent: "border-l-ug-red" },
    { label: "Bags Handled", value: stats.totalBags.toLocaleString(), icon: Luggage, accent: "border-l-ug-black" },
    { label: "Fuel Uplifted", value: `${(stats.totalFuel / 1000).toFixed(1)}k L`, icon: Fuel, accent: "border-l-ug-yellow" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <section className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className={`border-l-4 ${kpi.accent}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <kpi.icon className="h-4 w-4" />
                <span className="text-xs font-medium">{kpi.label}</span>
              </div>
              <p className="font-display text-2xl">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
        <Link href="/tracking" className="block">
          <Card className="border-l-4 border-l-ug-red h-full bg-ug-black text-white hover:bg-ug-black/90 transition-colors">
            <CardContent className="p-4 flex flex-col justify-center h-full">
              <div className="flex items-center gap-2 mb-1">
                <Radar className="h-4 w-4 text-ug-yellow radar-sweep" />
                <span className="text-xs font-medium text-white/70">Live Radar</span>
                <Badge variant="destructive" className="text-[10px] px-1.5 py-0 pulse-live">LIVE</Badge>
              </div>
              <p className="font-display text-xl text-ug-yellow">Track Flights</p>
            </CardContent>
          </Card>
        </Link>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        {[
          { title: "Real-Time Visibility", desc: "Monitor every departure from Entebbe hub with live KPIs", color: "bg-ug-yellow" },
          { title: "AI-Powered Queries", desc: "Ask natural language questions about delays and performance", color: "bg-ug-red text-white" },
          { title: "Delay Intelligence", desc: "Capture narratives, codes, and transit pax in one workflow", color: "bg-ug-black text-white" },
        ].map((item) => (
          <div key={item.title} className={`rounded-xl p-6 ${item.color}`}>
            <h3 className="font-display text-xl mb-1">{item.title}</h3>
            <p className="text-sm opacity-80">{item.desc}</p>
          </div>
        ))}
      </section>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Flights Today</CardTitle>
          <Badge variant="secondary">{serializedFlights.length} flights</Badge>
        </CardHeader>
        <CardContent>
          <RecentFlightsList flights={serializedFlights} />
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
