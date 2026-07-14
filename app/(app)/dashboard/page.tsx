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
  MessageSquare,
  Plus,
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

  const heroKpis = [
    {
      label: "Flights Today",
      value: String(stats.total),
      icon: Plane,
      tone: "border-l-signal",
    },
    {
      label: "On-Time",
      value: `${stats.onTimePct}%`,
      sub: `${stats.onTime} flights`,
      icon: TrendingUp,
      tone: "border-l-emerald-500",
    },
    {
      label: "Delayed",
      value: String(stats.delayed),
      icon: AlertTriangle,
      tone: "border-l-alert",
    },
  ];

  const secondary = [
    { label: "Passengers", value: stats.totalPassengers.toLocaleString(), icon: Users },
    { label: "Avg Delay", value: `${stats.avgDelay} min`, icon: Clock },
    { label: "Bags", value: stats.totalBags.toLocaleString(), icon: Luggage },
    { label: "Fuel", value: `${(stats.totalFuel / 1000).toFixed(1)}k L`, icon: Fuel },
  ];

  const actions = [
    { href: "/flights/new", label: "Enter flight", icon: Plus },
    { href: "/chat", label: "Ask AI", icon: MessageSquare },
    { href: "/tracking", label: "Open radar", icon: Radar },
  ];

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8 space-y-6 sm:space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 animate-fade-up">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-wide">Station Dashboard</h1>
          <span className="section-rule" />
          <p className="text-sm text-muted-foreground mt-2">Entebbe hub · today&apos;s operations</p>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground tabular-nums">
          {today.toLocaleDateString(undefined, {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>
      </header>

      {/* Hero KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 animate-fade-up-delay-1">
        {heroKpis.map((kpi) => (
          <Card key={kpi.label} className={`border-l-4 ${kpi.tone} shadow-sm`}>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <kpi.icon className="h-4 w-4 shrink-0" />
                <span className="text-xs font-semibold uppercase tracking-wide">{kpi.label}</span>
              </div>
              <p className="font-display text-3xl sm:text-4xl leading-none">{kpi.value}</p>
              {"sub" in kpi && kpi.sub && (
                <p className="text-xs text-muted-foreground mt-1">{kpi.sub}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Secondary metrics + Live Radar */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 animate-fade-up-delay-2">
        {secondary.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border bg-surface/80 px-3 py-3 sm:px-4 sm:py-3.5"
          >
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <kpi.icon className="h-3.5 w-3.5" />
              <span className="text-[11px] font-medium uppercase tracking-wide truncate">
                {kpi.label}
              </span>
            </div>
            <p className="font-display text-xl sm:text-2xl leading-none truncate">{kpi.value}</p>
          </div>
        ))}
        <Link href="/tracking" className="col-span-2 sm:col-span-3 lg:col-span-1 block group">
          <div className="rounded-lg border border-signal/30 bg-ink text-white px-3 py-3 sm:px-4 sm:py-3.5 h-full flex flex-col justify-center transition-colors group-hover:bg-ink-soft">
            <div className="flex items-center gap-2 mb-1">
              <Radar className="h-3.5 w-3.5 text-signal radar-sweep" />
              <span className="text-[11px] font-medium uppercase tracking-wide text-white/70">
                Live Radar
              </span>
              <Badge variant="destructive" className="text-[10px] px-1.5 py-0 pulse-live ml-auto sm:ml-0">
                LIVE
              </Badge>
            </div>
            <p className="font-display text-xl text-signal leading-none">Track Flights</p>
          </div>
        </Link>
      </section>

      {/* Action rail */}
      <nav className="flex flex-col sm:flex-row gap-2 sm:gap-0 sm:divide-x divide-mist rounded-lg border bg-surface overflow-hidden animate-fade-up-delay-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-semibold hover:bg-signal/15 transition-colors"
          >
            <action.icon className="h-4 w-4 text-signal" />
            {action.label}
          </Link>
        ))}
      </nav>

      <Card className="shadow-sm overflow-hidden">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-6 py-4 sm:py-5">
          <CardTitle className="text-xl sm:text-2xl">Recent Flights Today</CardTitle>
          <Badge variant="secondary">{serializedFlights.length} flights</Badge>
        </CardHeader>
        <CardContent className="px-3 sm:px-6 pb-4 sm:pb-6">
          <RecentFlightsList flights={serializedFlights} />
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8 space-y-6">
      <Skeleton className="h-10 w-48 sm:w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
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
