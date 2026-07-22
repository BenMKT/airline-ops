import type { SafetyReportType } from "@prisma/client";
import { createSafetyReport, listSafetyReports } from "@/lib/data/repository";
import { safetyReportSchema } from "@/lib/validations/safety";
import { startOfDay, endOfDay, subDays } from "date-fns";
import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { SAFETY_REPORT_TYPES } from "@/lib/safety/catalog";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const station = searchParams.get("station") || undefined;
  const typeParam = searchParams.get("type");
  const type =
    typeParam && (SAFETY_REPORT_TYPES as string[]).includes(typeParam)
      ? (typeParam as SafetyReportType)
      : undefined;
  const days = parseInt(searchParams.get("days") || "30", 10);
  const take = parseInt(searchParams.get("limit") || "50", 10);

  const end = endOfDay(new Date());
  const start = startOfDay(subDays(end, days));

  const reports = await listSafetyReports({
    station,
    type,
    dateGte: start,
    dateLte: end,
    take,
  });

  return NextResponse.json(reports);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = safetyReportSchema.parse(body);

    const payload: Prisma.InputJsonValue = {
      immediateAction: parsed.immediateAction ?? null,
      personsInvolved: parsed.personsInvolved ?? null,
      equipmentInvolved: parsed.equipmentInvolved ?? null,
      weatherConditions: parsed.weatherConditions ?? null,
      spiIndicator: parsed.spiIndicator ?? null,
      spiPeriod: parsed.spiPeriod ?? null,
      spiValue: parsed.spiValue ?? null,
      spiTarget: parsed.spiTarget ?? null,
      dgClass: parsed.dgClass ?? null,
    };

    const report = await createSafetyReport({
      type: parsed.type,
      station: parsed.station,
      severity: parsed.severity ?? null,
      title: parsed.title,
      summary: parsed.summary,
      payload,
      flightNumber: parsed.flightNumber?.toUpperCase() || null,
      location: parsed.location || null,
      occurredAt: parsed.occurredAt ? new Date(parsed.occurredAt) : null,
      status: parsed.status ?? "SUBMITTED",
      submittedById: session.user.id,
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Safety report create error:", error);
    return NextResponse.json(
      { error: "Invalid safety report payload" },
      { status: 400 }
    );
  }
}
