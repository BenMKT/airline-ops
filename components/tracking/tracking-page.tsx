"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Maximize2, Search } from "lucide-react";
import {
  resolveFr24Url,
  STATIONS,
  buildFr24AirportUrl,
  FR24_HOME_URL,
} from "@/lib/tracking/fr24-urls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatTime } from "@/lib/utils/dates";
import { cn } from "@/lib/utils";

type QueueFlight = {
  id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  std: string;
  delayMinutes: number;
};

function RadarSweep() {
  return (
    <svg viewBox="0 0 200 200" className="w-36 h-36 sm:w-48 sm:h-48 mx-auto opacity-40">
      <circle cx="100" cy="100" r="90" fill="none" stroke="#E6B800" strokeWidth="1" />
      <circle cx="100" cy="100" r="60" fill="none" stroke="#E6B800" strokeWidth="0.5" />
      <circle cx="100" cy="100" r="30" fill="none" stroke="#E6B800" strokeWidth="0.5" />
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="10"
        stroke="#E6B800"
        strokeWidth="2"
        className="radar-sweep"
        style={{ transformOrigin: "100px 100px" }}
      />
    </svg>
  );
}

function Fr24LinkPanel({
  fr24Url,
  selectedFlight,
}: {
  fr24Url: string;
  selectedFlight: QueueFlight | null;
}) {
  function openUrl(url: string, target = "_blank") {
    window.open(url, target, "noopener,noreferrer");
  }

  function openPopup() {
    const w = 1200;
    const h = 800;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    window.open(fr24Url, "fr24_radar", `width=${w},height=${h},left=${left},top=${top},noopener,noreferrer`);
  }

  return (
    <div className="flex flex-col items-center justify-center h-full bg-ink text-white p-4 sm:p-8 relative overflow-hidden ops-grid">
      <div className="absolute inset-3 sm:inset-4 border border-signal/30 pointer-events-none">
        <div className="absolute top-0 left-0 w-6 h-6 sm:w-8 sm:h-8 border-t-4 border-l-4 border-signal" />
        <div className="absolute top-0 right-0 w-6 h-6 sm:w-8 sm:h-8 border-t-4 border-r-4 border-signal" />
        <div className="absolute bottom-0 left-0 w-6 h-6 sm:w-8 sm:h-8 border-b-4 border-l-4 border-signal" />
        <div className="absolute bottom-0 right-0 w-6 h-6 sm:w-8 sm:h-8 border-b-4 border-r-4 border-signal" />
      </div>
      <RadarSweep />
      <h3 className="font-display text-xl sm:text-2xl text-signal mb-2">Live Radar</h3>
      <p className="text-white/60 text-sm text-center max-w-md mb-6 px-2">
        FlightRadar24 cannot be embedded in this app. Open the live map on their website — select a
        flight from the queue for a direct track link.
      </p>
      {selectedFlight && (
        <div className="bg-white/10 border border-signal/40 rounded-lg p-4 mb-6 text-center w-full max-w-xs">
          <p className="font-display text-xl">{selectedFlight.flightNumber}</p>
          <p className="text-sm text-white/70">
            {selectedFlight.origin} → {selectedFlight.destination}
          </p>
          <p className="text-sm tabular-nums">STD {formatTime(selectedFlight.std)}</p>
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap justify-center w-full max-w-lg px-2">
        <Button onClick={() => openUrl(FR24_HOME_URL)} className="w-full sm:w-auto">
          <ExternalLink className="h-4 w-4 mr-2" />
          Open FlightRadar24.com
        </Button>
        <Button
          variant="outline"
          className="border-signal text-signal hover:bg-signal hover:text-signal-fg w-full sm:w-auto"
          onClick={() => openUrl(fr24Url)}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          {selectedFlight ? `Track ${selectedFlight.flightNumber}` : "Open station map"}
        </Button>
        <Button
          variant="outline"
          className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto"
          onClick={openPopup}
        >
          <Maximize2 className="h-4 w-4 mr-2" />
          Open radar window
        </Button>
      </div>
      <p className="text-xs text-white/40 mt-8 text-center px-4">
        Powered by{" "}
        <a
          href={FR24_HOME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-signal"
        >
          FlightRadar24
        </a>{" "}
        — external live data
      </p>
    </div>
  );
}

export function TrackingPageClient() {
  const searchParams = useSearchParams();
  const initialFlight = searchParams.get("flight");
  const initialStation = searchParams.get("station") || "EBB";

  const [flights, setFlights] = useState<QueueFlight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<string | null>(initialFlight);
  const [station, setStation] = useState(initialStation);
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const fr24Url = resolveFr24Url({
    flight: selectedFlight,
    station,
  });

  useEffect(() => {
    fetch("/api/flights?date=today&limit=20")
      .then((r) => r.json())
      .then(setFlights);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "f" || e.key === "F") {
        if (document.activeElement?.tagName !== "INPUT") {
          e.preventDefault();
          searchRef.current?.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = flights.filter((f) =>
    f.flightNumber.toLowerCase().includes(search.toLowerCase())
  );

  const selected = flights.find((f) => f.flightNumber === selectedFlight) || null;

  return (
    <div className="flex flex-col h-[calc(100svh-3.5rem)] sm:h-[calc(100svh-4rem)]">
      <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b bg-surface gap-3 flex-wrap">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <h1 className="font-display text-xl sm:text-2xl truncate">Mission Control</h1>
          <Badge variant="destructive" className="pulse-live shrink-0">
            LIVE
          </Badge>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <a
            href={FR24_HOME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-ink hover:text-alert underline-offset-2 hover:underline"
          >
            flightradar24.com ↗
          </a>
          <a
            href={buildFr24AirportUrl(station)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-ink hidden sm:inline"
          >
            {STATIONS[station]?.name || station} arrivals →
          </a>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        <aside className="lg:w-[30%] xl:w-[28%] border-b lg:border-b-0 lg:border-r bg-surface flex flex-col max-h-[40vh] sm:max-h-64 lg:max-h-none shrink-0">
          <div className="p-3 border-b space-y-2">
            <div className="flex gap-2 flex-wrap">
              {Object.keys(STATIONS).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setStation(s);
                    setSelectedFlight(null);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded text-xs font-semibold transition-colors",
                    station === s && !selectedFlight
                      ? "bg-signal text-signal-fg"
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchRef}
                placeholder="Search flight (F)"
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filtered[0]) setSelectedFlight(filtered[0].flightNumber);
                }}
              />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase px-2 py-1">
                Today&apos;s Ops Queue
              </p>
              {filtered.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFlight(f.flightNumber)}
                  className={cn(
                    "w-full text-left rounded-lg p-3 transition-colors border-l-4",
                    selectedFlight === f.flightNumber
                      ? "bg-signal/15 border-l-signal border border-signal/40"
                      : "border-l-transparent hover:bg-muted"
                  )}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-display text-lg">{f.flightNumber}</span>
                    <Badge variant={f.delayMinutes > 0 ? "destructive" : "success"} className="text-[10px] shrink-0">
                      {f.delayMinutes > 0 ? `+${f.delayMinutes}m` : "OT"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {f.origin} → {f.destination}
                  </p>
                  <p className="text-xs tabular-nums">STD {formatTime(f.std)}</p>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No flights found</p>
              )}
            </div>
          </ScrollArea>
        </aside>

        <div className="flex-1 min-h-[45vh] lg:min-h-0 relative bg-ink">
          <Fr24LinkPanel fr24Url={fr24Url} selectedFlight={selected} />
        </div>
      </div>
    </div>
  );
}
