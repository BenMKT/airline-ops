"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { SafetyReportType } from "@prisma/client";
import { SAFETY_FORM_CATALOG, SAFETY_SEVERITY_LABELS } from "@/lib/safety/catalog";
import { safetyReportSchema, type SafetyReportInput } from "@/lib/validations/safety";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { FileText, Shield } from "lucide-react";

const STATIONS = ["EBB", "NBO", "JNB"];

export function SafetyDesk() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<SafetyReportType>("INCIDENT");
  const [submitting, setSubmitting] = useState(false);

  const meta = useMemo(
    () => SAFETY_FORM_CATALOG.find((f) => f.type === selectedType)!,
    [selectedType]
  );

  const form = useForm({
    resolver: zodResolver(safetyReportSchema),
    defaultValues: {
      type: "INCIDENT" as SafetyReportType,
      station: "EBB",
      severity: "MEDIUM" as const,
      title: "",
      summary: "",
      flightNumber: "",
      location: "",
      occurredAt: new Date().toISOString().slice(0, 16),
      status: "SUBMITTED" as const,
      immediateAction: "",
      personsInvolved: "",
      equipmentInvolved: "",
      weatherConditions: "",
      spiIndicator: "",
      spiPeriod: "",
      spiValue: undefined,
      spiTarget: undefined,
      dgClass: "",
    },
  });

  const stationValue = useWatch({ control: form.control, name: "station" });
  const severityValue = useWatch({ control: form.control, name: "severity" });

  function selectType(type: SafetyReportType) {
    setSelectedType(type);
    form.setValue("type", type);
    if (type === "SPI") {
      form.setValue("severity", "LOW");
      form.setValue("title", form.getValues("title") || "SPI entry");
    }
  }

  async function onSubmit(data: SafetyReportInput) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/safety-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type: selectedType }),
      });
      if (!res.ok) throw new Error("Failed");
      const report = await res.json();
      toast.success(`Report filed · ${report.reportNumber}`, {
        action: {
          label: "View analytics",
          onClick: () => router.push("/analytics"),
        },
      });
      form.reset({
        ...form.getValues(),
        title: "",
        summary: "",
        flightNumber: "",
        location: "",
        immediateAction: "",
        personsInvolved: "",
        equipmentInvolved: "",
        weatherConditions: "",
        spiIndicator: "",
        spiPeriod: "",
        spiValue: undefined,
        spiTarget: undefined,
        dgClass: "",
        occurredAt: new Date().toISOString().slice(0, 16),
        type: selectedType,
        status: "SUBMITTED",
      });
    } catch {
      toast.error("Failed to submit safety report");
    } finally {
      setSubmitting(false);
    }
  }

  const isSpi = selectedType === "SPI";
  const isDg = selectedType === "DANGEROUS_GOODS";

  return (
    <div className="flex flex-col h-[calc(100svh-3.5rem)] sm:h-[calc(100svh-4rem)]">
      <div className="flex items-center justify-between gap-3 px-3 sm:px-4 py-3 border-b bg-surface flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-signal shrink-0" />
            <h1 className="font-display text-xl sm:text-2xl truncate">Safety Desk</h1>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            File airside safety reports · SMS front door for station teams
          </p>
        </div>
        <Badge variant="secondary" className="shrink-0">
          Just culture
        </Badge>
      </div>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        <aside className="lg:w-[32%] xl:w-[28%] border-b lg:border-b-0 lg:border-r bg-surface flex flex-col max-h-[40vh] lg:max-h-none shrink-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-3 pt-3 pb-2">
            Report types
          </p>
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {SAFETY_FORM_CATALOG.map((item) => {
              const Icon = item.icon;
              const active = selectedType === item.type;
              return (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => selectType(item.type)}
                  className={cn(
                    "w-full text-left rounded-lg border border-l-4 p-3 transition-colors",
                    item.accent.split(" ")[0],
                    active
                      ? "bg-signal/15 border-signal/40"
                      : "bg-surface hover:bg-muted/60 border-transparent"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                        active ? "bg-signal text-signal-fg" : "bg-muted text-ink"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm">{item.shortLabel}</span>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {item.minutes}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="flex-1 min-h-0 overflow-y-auto ops-canvas">
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mx-auto max-w-3xl p-3 sm:p-6 space-y-5 pb-28 sm:pb-8"
          >
            <div className="rounded-xl border bg-surface shadow-sm overflow-hidden">
              <div className="bg-ink text-white px-4 sm:px-6 py-4 flex items-start gap-3">
                <FileText className="h-5 w-5 text-signal shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/60">
                    Uganda Airlines · Ground Ops SMS
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl mt-1">{meta.label}</h2>
                  <p className="text-sm text-white/65 mt-1">{meta.description}</p>
                </div>
              </div>

              <div className="p-4 sm:p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Station</Label>
                    <Select
                      value={stationValue}
                      onValueChange={(v) => form.setValue("station", v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATIONS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Severity</Label>
                    <Select
                      value={severityValue || "MEDIUM"}
                      onValueChange={(v) =>
                        form.setValue("severity", v as SafetyReportInput["severity"])
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(SAFETY_SEVERITY_LABELS) as Array<
                          keyof typeof SAFETY_SEVERITY_LABELS
                        >).map((s) => (
                          <SelectItem key={s} value={s}>
                            {SAFETY_SEVERITY_LABELS[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Occurred at</Label>
                    <Input type="datetime-local" {...form.register("occurredAt")} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    {...form.register("title")}
                    placeholder="Short headline for the report"
                  />
                  {form.formState.errors.title && (
                    <p className="text-xs text-alert">{form.formState.errors.title.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Flight number (optional)</Label>
                    <Input {...form.register("flightNumber")} placeholder="UR202" />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input
                      {...form.register("location")}
                      placeholder="Stand, bay, roadway…"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{isSpi ? "SPI notes / context" : "Narrative / summary"}</Label>
                  <textarea
                    className="flex min-h-30 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                    {...form.register("summary")}
                    placeholder={
                      isSpi
                        ? "Describe the measurement context and any caveats…"
                        : "What happened, when, who was involved, and immediate conditions…"
                    }
                  />
                  {form.formState.errors.summary && (
                    <p className="text-xs text-alert">{form.formState.errors.summary.message}</p>
                  )}
                </div>

                {isSpi ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border border-signal/30 bg-signal/5 p-4">
                    <div className="space-y-2 sm:col-span-2">
                      <Label>SPI indicator</Label>
                      <Input
                        {...form.register("spiIndicator")}
                        placeholder="e.g. Bird activity observations"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Period</Label>
                      <Input {...form.register("spiPeriod")} placeholder="2026-06 or 2026-Q2" />
                    </div>
                    <div className="space-y-2">
                      <Label>Value</Label>
                      <Input type="number" step="any" {...form.register("spiValue")} />
                    </div>
                    <div className="space-y-2">
                      <Label>Target</Label>
                      <Input type="number" step="any" {...form.register("spiTarget")} />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Persons involved</Label>
                      <Input {...form.register("personsInvolved")} />
                    </div>
                    <div className="space-y-2">
                      <Label>Equipment involved</Label>
                      <Input {...form.register("equipmentInvolved")} />
                    </div>
                    <div className="space-y-2">
                      <Label>Weather / conditions</Label>
                      <Input {...form.register("weatherConditions")} />
                    </div>
                    {isDg && (
                      <div className="space-y-2">
                        <Label>DG class / UN</Label>
                        <Input {...form.register("dgClass")} placeholder="Class 9 — Lithium…" />
                      </div>
                    )}
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Immediate action taken</Label>
                      <textarea
                        className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                        {...form.register("immediateAction")}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="fixed bottom-0 inset-x-0 z-40 border-t bg-surface/95 backdrop-blur-sm p-3 lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0 flex gap-3 justify-stretch sm:justify-end pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-0">
              <Button
                type="button"
                variant="outline"
                className="flex-1 sm:flex-none"
                onClick={() => form.reset()}
              >
                Clear
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="flex-1 sm:flex-none active:scale-[0.98] transition-transform"
              >
                {submitting ? "Filing…" : "Submit report"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
