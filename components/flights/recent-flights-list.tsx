"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Radar, Paperclip, FileText } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTime, formatAirborneDuration } from "@/lib/utils/dates";
import { DELAY_CODE_LABELS } from "@/lib/analytics/queries";
import { cn } from "@/lib/utils";
import type { DelayCode } from "@prisma/client";

type FlightSummary = {
  id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  std: string;
  atd: string | null;
  delayMinutes: number;
  delayCodes: DelayCode[];
};

type FlightDetail = FlightSummary & {
  delayNarrative?: string | null;
  supplementaryInfo?: string | null;
  transitPax?: unknown;
  businessPax?: number;
  economyPax?: number;
  infantPax?: number;
  airborneTime?: string | null;
  touchdown?: string | null;
  ata?: string | null;
  totalBags?: number;
  totalBagsWeightKg?: number;
  fuelUpliftedLitres?: number;
  blockFuelLitres?: number;
  fuelRemainingLitres?: number;
  cargoDescription?: string | null;
  cargoWeightKg?: number;
  documents?: FlightDocument[];
};

type FlightDocument = { name: string; type: string; size: number; url: string };

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function RecentFlightCard({ flight }: { flight: FlightSummary }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<FlightDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDocs, setShowDocs] = useState(false);

  async function handleOpen(isOpen: boolean) {
    setOpen(isOpen);
    if (isOpen && !detail && !loading) {
      setLoading(true);
      try {
        const res = await fetch(`/api/flights/${flight.id}`);
        const data = await res.json();
        setDetail(data);
      } finally {
        setLoading(false);
      }
    }
  }

  const isDelayed = flight.delayMinutes > 0;

  return (
    <Collapsible open={open} onOpenChange={handleOpen}>
      <div
        className={cn(
          "rounded-lg border bg-surface overflow-hidden border-l-4",
          isDelayed ? "border-l-alert" : "border-l-emerald-500"
        )}
      >
        <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 p-3 sm:p-4 hover:bg-muted/50 transition-colors text-left">
          <div className="flex items-center gap-2 sm:gap-4 flex-wrap min-w-0">
            <span className="font-display text-lg sm:text-xl">{flight.flightNumber}</span>
            <span className="text-muted-foreground font-medium text-sm sm:text-base">
              {flight.origin} → {flight.destination}
            </span>
            <span className="text-xs sm:text-sm tabular-nums">
              STD {formatTime(flight.std)} → ATD {formatTime(flight.atd)}
            </span>
            <Badge
              variant={isDelayed ? "destructive" : "success"}
              className={isDelayed ? "pulse-live" : undefined}
            >
              {isDelayed ? `+${flight.delayMinutes} min` : "On Time"}
            </Badge>
          </div>
          {open ? <ChevronUp className="h-5 w-5 shrink-0" /> : <ChevronDown className="h-5 w-5 shrink-0" />}
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t px-4 py-4 space-y-4 bg-muted/20">
            {loading && <Skeleton className="h-32 w-full" />}
            {detail && (
              <>
                {detail.delayNarrative && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Delay Narrative</p>
                    <p className="text-sm">{detail.delayNarrative}</p>
                  </div>
                )}
                {detail.delayCodes && detail.delayCodes.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {detail.delayCodes.map((c) => (
                      <Badge key={c} variant="outline">{DELAY_CODE_LABELS[c]}</Badge>
                    ))}
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Timings (UTC / Zulu)</p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                    <div><span className="text-muted-foreground">STD:</span> {formatTime(detail.std)}</div>
                    <div><span className="text-muted-foreground">ATD (off-chocks):</span> {formatTime(detail.atd)}</div>
                    <div><span className="text-muted-foreground">Airborne:</span> {formatTime(detail.airborneTime)}</div>
                    <div><span className="text-muted-foreground">Touchdown:</span> {formatTime(detail.touchdown)}</div>
                    <div><span className="text-muted-foreground">ATA (on-chocks):</span> {formatTime(detail.ata)}</div>
                    <div><span className="text-muted-foreground">Airborne duration:</span> {formatAirborneDuration(detail.airborneTime, detail.touchdown)}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Business:</span> {detail.businessPax}</div>
                  <div><span className="text-muted-foreground">Economy:</span> {detail.economyPax}</div>
                  <div><span className="text-muted-foreground">Infants:</span> {detail.infantPax}</div>
                  <div><span className="text-muted-foreground">Bags:</span> {detail.totalBags} ({detail.totalBagsWeightKg} kg)</div>
                  <div><span className="text-muted-foreground">Fuel uplift:</span> {detail.fuelUpliftedLitres} L</div>
                  {typeof detail.blockFuelLitres === "number" && detail.blockFuelLitres > 0 && (
                    <div><span className="text-muted-foreground">Block FOB:</span> {detail.blockFuelLitres.toLocaleString()} L</div>
                  )}
                  {typeof detail.blockFuelLitres === "number" &&
                    detail.blockFuelLitres > 0 &&
                    typeof detail.fuelRemainingLitres === "number" &&
                    detail.fuelRemainingLitres > 0 && (
                      <div>
                        <span className="text-muted-foreground">Fuel burned:</span>{" "}
                        {Math.max(0, detail.blockFuelLitres - detail.fuelRemainingLitres).toLocaleString()} L
                      </div>
                    )}
                  {detail.cargoDescription && (
                    <div><span className="text-muted-foreground">Cargo:</span> {detail.cargoDescription} ({detail.cargoWeightKg} kg)</div>
                  )}
                </div>
                {Array.isArray(detail.transitPax) && detail.transitPax.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Transit Passengers</p>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-1">Destination</th>
                          <th className="text-right py-1">Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(detail.transitPax as { destination: string; count: number }[]).map((t) => (
                          <tr key={t.destination} className="border-b border-muted">
                            <td className="py-1">{t.destination}</td>
                            <td className="text-right py-1">{t.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {detail.supplementaryInfo && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Supplementary Info</p>
                    <p className="text-sm">{detail.supplementaryInfo}</p>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/tracking?flight=${flight.flightNumber}`}>
                      <Radar className="h-4 w-4 mr-2" />
                      Track Live on FR24
                    </Link>
                  </Button>
                  {Array.isArray(detail.documents) && detail.documents.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDocs((v) => !v)}
                    >
                      <Paperclip className="h-4 w-4 mr-2" />
                      {showDocs ? "Hide" : "View"} Flight Docs ({detail.documents.length})
                    </Button>
                  )}
                </div>
                {showDocs && Array.isArray(detail.documents) && detail.documents.length > 0 && (
                  <ul className="space-y-2">
                    {detail.documents.map((doc, i) => (
                      <li key={`${doc.name}-${i}`}>
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={doc.name}
                          className="flex items-center gap-3 rounded-md border bg-white px-3 py-2 text-sm hover:bg-muted/50 transition-colors"
                        >
                          <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                          <span className="flex-1 truncate">{doc.name}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(doc.size)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

export function RecentFlightsList({ flights }: { flights: FlightSummary[] }) {
  if (flights.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8">
        No flights recorded today.{" "}
        <Link href="/flights/new" className="text-ink font-semibold underline">
          Enter a flight
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {flights.map((flight) => (
        <RecentFlightCard key={flight.id} flight={flight} />
      ))}
    </div>
  );
}
