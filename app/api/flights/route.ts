import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listFlights, createFlight } from "@/lib/data/repository";
import { startOfDay, endOfDay } from "date-fns";
import { flightOperationSchema } from "@/lib/validations/flight";
import { computeDelayMinutes, parseUtcDateTime } from "@/lib/utils/dates";
import { revalidateTag } from "next/cache";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const dateFilter = searchParams.get("date");
  const station = searchParams.get("station") || undefined;
  const limit = parseInt(searchParams.get("limit") || "50", 10);
  const flightNumber = searchParams.get("flightNumber") || undefined;

  const isToday = dateFilter === "today";
  const now = new Date();

  const flights = await listFlights({
    station,
    flightNumberContains: flightNumber,
    dateGte: isToday ? startOfDay(now) : undefined,
    dateLte: isToday ? endOfDay(now) : undefined,
    orderBy: "std_desc",
    take: limit,
  });

  return NextResponse.json(flights);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = flightOperationSchema.parse(body);

    const std = parseUtcDateTime(parsed.std);
    const atd = parsed.atd ? parseUtcDateTime(parsed.atd) : null;
    const delayMinutes = atd ? computeDelayMinutes(std, atd) : 0;

    const flight = await createFlight({
      flightNumber: parsed.flightNumber.toUpperCase(),
      date: parseUtcDateTime(parsed.date),
      station: parsed.station.toUpperCase(),
      std,
      atd,
      airborneTime: parsed.airborneTime ? parseUtcDateTime(parsed.airborneTime) : null,
      touchdown: parsed.touchdown ? parseUtcDateTime(parsed.touchdown) : null,
      ata: parsed.ata ? parseUtcDateTime(parsed.ata) : null,
      origin: parsed.origin.toUpperCase(),
      destination: parsed.destination.toUpperCase(),
      distanceKm: parsed.distanceKm ?? null,
      businessPax: parsed.businessPax,
      economyPax: parsed.economyPax,
      infantPax: parsed.infantPax,
      transitPax: parsed.transitPax,
      delayCodes: parsed.delayCodes,
      delayMinutes,
      delayNarrative: parsed.delayNarrative,
      supplementaryInfo: parsed.supplementaryInfo,
      totalBags: parsed.totalBags,
      totalBagsWeightKg: parsed.totalBagsWeightKg,
      fuelUpliftedLitres: parsed.fuelUpliftedLitres,
      blockFuelLitres: parsed.blockFuelLitres,
      fuelRemainingLitres: parsed.fuelRemainingLitres,
      cargoDescription: parsed.cargoDescription,
      cargoWeightKg: parsed.cargoWeightKg,
      documents: parsed.documents,
      createdById: session.user.id,
    });

    revalidateTag("dashboard-stats", "max");

    return NextResponse.json(flight, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Invalid flight data" }, { status: 400 });
  }
}
