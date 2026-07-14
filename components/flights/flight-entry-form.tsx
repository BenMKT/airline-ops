"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Link from "next/link";
import { flightOperationSchema, type FlightDocument } from "@/lib/validations/flight";
import { computeDelayMinutes, formatAirborneDuration } from "@/lib/utils/dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Paperclip, FileText, X } from "lucide-react";

const MAX_DOC_BYTES = 15 * 1024 * 1024; // 15 MB per file

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDocument(file: File): Promise<FlightDocument | null> {
  return new Promise((resolve) => {
    if (file.size > MAX_DOC_BYTES) {
      toast.error(`${file.name} exceeds the 15 MB limit`);
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        url: String(reader.result),
      });
    reader.onerror = () => {
      toast.error(`Failed to read ${file.name}`);
      resolve(null);
    };
    reader.readAsDataURL(file);
  });
}

const DELAY_OPTIONS = ["WEATHER", "TECHNICAL", "CREW", "ATC", "SECURITY", "OTHER"] as const;

export function FlightEntryForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(flightOperationSchema),
    defaultValues: {
      flightNumber: "",
      date: new Date().toISOString().split("T")[0],
      station: "EBB",
      std: "",
      atd: "",
      airborneTime: "",
      touchdown: "",
      ata: "",
      origin: "EBB",
      destination: "",
      distanceKm: undefined,
      businessPax: 0,
      economyPax: 0,
      infantPax: 0,
      transitPax: [],
      delayCodes: [],
      delayNarrative: "",
      supplementaryInfo: "",
      totalBags: 0,
      totalBagsWeightKg: 0,
      fuelUpliftedLitres: 0,
      blockFuelLitres: 0,
      fuelRemainingLitres: 0,
      cargoDescription: "",
      cargoWeightKg: 0,
      documents: [],
    },
  });

  const [documents, setDocuments] = useState<FlightDocument[]>([]);

  async function handleAddFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const read = await Promise.all(Array.from(fileList).map(readFileAsDocument));
    const added = read.filter((d): d is FlightDocument => d !== null);
    if (added.length === 0) return;
    const next = [...documents, ...added];
    setDocuments(next);
    form.setValue("documents", next);
    toast.success(`${added.length} document${added.length > 1 ? "s" : ""} attached`);
  }

  function removeDocument(index: number) {
    const next = documents.filter((_, i) => i !== index);
    setDocuments(next);
    form.setValue("documents", next);
  }

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "transitPax",
  });

  const std = useWatch({ control: form.control, name: "std" });
  const atd = useWatch({ control: form.control, name: "atd" });
  const airborneTime = useWatch({ control: form.control, name: "airborneTime" });
  const touchdown = useWatch({ control: form.control, name: "touchdown" });
  const delayCodes = useWatch({ control: form.control, name: "delayCodes" }) ?? [];
  const blockFuelLitres = useWatch({ control: form.control, name: "blockFuelLitres" });
  const fuelRemainingLitres = useWatch({ control: form.control, name: "fuelRemainingLitres" });
  const delayPreview = std && atd ? computeDelayMinutes(std, atd) : 0;
  const airborneDuration = formatAirborneDuration(airborneTime, touchdown);
  // True burn = block fuel (departure FOB) − fuel remaining on arrival.
  const fuelBurned = Math.max(0, (Number(blockFuelLitres) || 0) - (Number(fuelRemainingLitres) || 0));

  function toggleDelayCode(code: string) {
    const current = form.getValues("delayCodes") ?? [];
    if (current.includes(code as typeof DELAY_OPTIONS[number])) {
      form.setValue("delayCodes", current.filter((c) => c !== code));
    } else {
      form.setValue("delayCodes", [...current, code as typeof DELAY_OPTIONS[number]]);
    }
  }

  async function onSubmit(data: Record<string, unknown>) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/flights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      const flight = await res.json();
      toast.success(`Flight ${flight.flightNumber} recorded`, {
        action: {
          label: "Track on radar",
          onClick: () => router.push(`/tracking?flight=${flight.flightNumber}`),
        },
      });
      router.push("/dashboard");
    } catch {
      toast.error("Failed to save flight");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto max-w-4xl px-3 sm:px-4 py-6 sm:py-8 space-y-5 sm:space-y-6 pb-24 sm:pb-8">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl sm:text-4xl">Enter Flight Operations</h1>
        <span className="section-rule" />
        <p className="text-sm sm:text-base text-muted-foreground mt-2">
          Record departure data for ground handling
        </p>
      </div>

      <Card>
        <CardHeader className="px-4 sm:px-6">
          <CardTitle className="text-xl sm:text-2xl">Flight & Schedule</CardTitle>
          <CardDescription>Basic flight identification and timing</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 px-4 sm:px-6">
          <div className="space-y-2">
            <Label>Flight Number</Label>
            <Input {...form.register("flightNumber")} placeholder="UR202" />
          </div>
          <div className="space-y-2">
            <Label>Date (UTC)</Label>
            <Input type="date" title="Date is recorded in UTC" {...form.register("date")} />
          </div>
          <div className="space-y-2">
            <Label>Station</Label>
            <Input {...form.register("station")} placeholder="EBB" maxLength={3} />
          </div>
          <div className="space-y-2">
            <Label>Distance (km)</Label>
            <Input
              type="number"
              placeholder="Obtain from Live Radar (Flightradar24)"
              {...form.register("distanceKm")}
            />
          </div>
          <div className="space-y-2">
            <Label>Origin</Label>
            <Input {...form.register("origin")} maxLength={3} />
          </div>
          <div className="space-y-2">
            <Label>Destination</Label>
            <Input {...form.register("destination")} maxLength={3} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timings (UTC / Zulu)</CardTitle>
          <CardDescription>
            Click each field to pick the date &amp; time. All values are entered and stored in
            UTC (Zulu) — ordered along the flight timeline.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 px-4 sm:px-6">
          <div className="space-y-2">
            <Label>STD — Scheduled Departure (UTC)</Label>
            <Input type="datetime-local" title="UTC / Zulu time" {...form.register("std")} />
          </div>
          <div className="space-y-2">
            <Label>ATD — Actual Departure, Off-Chocks (UTC)</Label>
            <Input type="datetime-local" title="UTC / Zulu time" {...form.register("atd")} />
          </div>
          <div className="space-y-2">
            <Label>Airborne — Wheels-Up (UTC)</Label>
            <Input type="datetime-local" title="UTC / Zulu time" {...form.register("airborneTime")} />
          </div>
          <div className="space-y-2">
            <Label>Touchdown — Wheels-Down (UTC)</Label>
            <Input type="datetime-local" title="UTC / Zulu time" {...form.register("touchdown")} />
          </div>
          <div className="space-y-2">
            <Label>ATA — Actual Arrival, On-Chocks (UTC)</Label>
            <Input type="datetime-local" title="UTC / Zulu time" {...form.register("ata")} />
          </div>
          <div className="space-y-2">
            <Label>Airborne Duration (auto)</Label>
            <div className="flex h-10 items-center gap-2 rounded-md border border-input bg-muted/40 px-3 text-sm">
              <span className="font-mono">{airborneDuration}</span>
              <span className="text-xs text-muted-foreground">
                calculated from Touchdown − Airborne
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Passengers</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 sm:px-6">
          <div className="space-y-2">
            <Label>Business</Label>
            <Input type="number" {...form.register("businessPax")} />
          </div>
          <div className="space-y-2">
            <Label>Economy</Label>
            <Input type="number" {...form.register("economyPax")} />
          </div>
          <div className="space-y-2">
            <Label>Infants</Label>
            <Input type="number" {...form.register("infantPax")} />
          </div>
          <div className="md:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <Label>Transit Passengers</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ destination: "", count: 0 })}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </div>
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">Destination</Label>
                  <Input {...form.register(`transitPax.${index}.destination`)} placeholder="LHR" maxLength={3} />
                </div>
                <div className="w-24 space-y-1">
                  <Label className="text-xs">Count</Label>
                  <Input type="number" {...form.register(`transitPax.${index}.count`)} />
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Delays</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {DELAY_OPTIONS.map((code) => {
              const selected = delayCodes.includes(code);
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => toggleDelayCode(code)}
                  className="focus:outline-none"
                >
                  <Badge variant={selected ? "destructive" : "outline"}>{code}</Badge>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <Label>Calculated Delay:</Label>
            <Badge variant={delayPreview > 0 ? "destructive" : "success"}>{delayPreview} minutes</Badge>
          </div>
          <div className="space-y-2">
            <Label>Delay Narrative</Label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...form.register("delayNarrative")}
            />
          </div>
          <div className="space-y-2">
            <Label>Supplementary Information (SI)</Label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...form.register("supplementaryInfo")}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ground Handling</CardTitle>
          <CardDescription>Baggage, fuel, and cargo</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 px-4 sm:px-6">
          <div className="space-y-2">
            <Label>Total Bags</Label>
            <Input type="number" {...form.register("totalBags")} />
          </div>
          <div className="space-y-2">
            <Label>Total Bags Weight (kg)</Label>
            <Input type="number" step="0.1" {...form.register("totalBagsWeightKg")} />
          </div>
          <div className="space-y-2">
            <Label>Fuel Uplifted (litres)</Label>
            <Input
              type="number"
              step="0.1"
              placeholder="Fuel loaded at this station"
              {...form.register("fuelUpliftedLitres")}
            />
          </div>
          <div className="space-y-2">
            <Label>Block Fuel — Departure FOB (litres)</Label>
            <Input
              type="number"
              step="0.1"
              placeholder="Total fuel on board at block-off (uplift + tankered)"
              {...form.register("blockFuelLitres")}
            />
          </div>
          <div className="space-y-2">
            <Label>Fuel Remaining on Arrival (litres)</Label>
            <Input
              type="number"
              step="0.1"
              placeholder="Tank fuel at block-in — used for true fuel burn"
              {...form.register("fuelRemainingLitres")}
            />
          </div>
          <div className="space-y-2">
            <Label>Fuel Burned (auto)</Label>
            <div className="flex h-10 items-center gap-2 rounded-md border border-input bg-muted/40 px-3 text-sm">
              <span className="font-mono">{fuelBurned.toLocaleString()} L</span>
              <span className="text-xs text-muted-foreground">
                Block Fuel − Remaining
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Cargo Description</Label>
            <Input {...form.register("cargoDescription")} />
          </div>
          <div className="space-y-2">
            <Label>Cargo Weight (kg)</Label>
            <Input type="number" step="0.1" {...form.register("cargoWeightKg")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Flight Documentation</CardTitle>
          <CardDescription>
            Attach any supporting files — load sheets, NOTOCs, gen-decs, photos. PDF, images
            and documents all supported.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label
            htmlFor="flight-docs"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input bg-muted/30 px-4 py-8 text-center transition-colors hover:bg-muted/50"
          >
            <Paperclip className="h-6 w-6 text-muted-foreground" />
            <span className="text-sm font-medium">Click to attach documents</span>
            <span className="text-xs text-muted-foreground">
              PDF, images (JPG/PNG), Word/Excel, etc. — up to 15 MB each
            </span>
            <input
              id="flight-docs"
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,image/*,application/pdf"
              className="hidden"
              onChange={(e) => {
                void handleAddFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>

          {documents.length > 0 && (
            <ul className="space-y-2">
              {documents.map((doc, index) => (
                <li
                  key={`${doc.name}-${index}`}
                  className="flex items-center gap-3 rounded-md border bg-surface px-3 py-2 text-sm"
                >
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">{doc.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(doc.size)}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => removeDocument(index)}
                    aria-label={`Remove ${doc.name}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="fixed bottom-0 inset-x-0 z-40 border-t bg-surface/95 backdrop-blur-sm p-3 sm:static sm:border-0 sm:bg-transparent sm:backdrop-blur-none sm:p-0 flex gap-3 justify-stretch sm:justify-end pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-0">
        <Button type="button" variant="outline" asChild className="flex-1 sm:flex-none">
          <Link href="/dashboard">Cancel</Link>
        </Button>
        <Button type="submit" disabled={submitting} className="flex-1 sm:flex-none active:scale-[0.98] transition-transform">
          {submitting ? "Saving..." : "Save Flight Record"}
        </Button>
      </div>
    </form>
  );
}
