import type {
  FlightOperation,
  Notification,
  NotificationRead,
  Prisma,
  SafetyReport,
  SafetyReportType,
  User,
  UserRole,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  mockFlights,
  mockNotifications,
  mockNotificationReads,
  mockSafetyReports,
  mockUsers,
} from "@/lib/data/mock-data";
import { SAFETY_REPORT_TYPES } from "@/lib/safety/catalog";

/**
 * Data-access layer. When USE_MOCK_DB is enabled every read/write is served
 * from the in-memory dataset in lib/data/mock-data.ts, so the app runs with no
 * PostgreSQL/Prisma connection. Otherwise the exact same calls hit Prisma.
 */
export const USE_MOCK_DB =
  process.env.USE_MOCK_DB === "1" || process.env.USE_MOCK_DB === "true";

export type FlightWithCreator = FlightOperation & {
  createdBy: { name: string };
};

export type NotificationWithMeta = Notification & {
  author: { name: string };
  reads: NotificationRead[];
};

export type ListFlightsOptions = {
  station?: string;
  flightNumberContains?: string;
  dateGte?: Date;
  dateLte?: Date;
  delayedOnly?: boolean;
  take?: number;
  orderBy?: "std_desc" | "date_asc";
};

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function listFlights(
  options: ListFlightsOptions = {}
): Promise<FlightOperation[]> {
  const {
    station,
    flightNumberContains,
    dateGte,
    dateLte,
    delayedOnly,
    take,
    orderBy = "std_desc",
  } = options;

  if (USE_MOCK_DB) {
    let flights = [...mockFlights];

    if (station) flights = flights.filter((f) => f.station === station);
    if (flightNumberContains) {
      const q = flightNumberContains.toLowerCase();
      flights = flights.filter((f) => f.flightNumber.toLowerCase().includes(q));
    }
    if (dateGte) flights = flights.filter((f) => f.date.getTime() >= dateGte.getTime());
    if (dateLte) flights = flights.filter((f) => f.date.getTime() <= dateLte.getTime());
    if (delayedOnly) flights = flights.filter((f) => f.delayMinutes > 0);

    flights.sort((a, b) =>
      orderBy === "date_asc"
        ? a.date.getTime() - b.date.getTime() || a.std.getTime() - b.std.getTime()
        : b.std.getTime() - a.std.getTime()
    );

    return typeof take === "number" ? flights.slice(0, take) : flights;
  }

  const where: Prisma.FlightOperationWhereInput = {
    station: station || undefined,
    flightNumber: flightNumberContains
      ? { contains: flightNumberContains, mode: "insensitive" }
      : undefined,
    delayMinutes: delayedOnly ? { gt: 0 } : undefined,
  };

  if (dateGte || dateLte) {
    where.date = {
      ...(dateGte ? { gte: dateGte } : {}),
      ...(dateLte ? { lte: dateLte } : {}),
    };
  }

  return prisma.flightOperation.findMany({
    where,
    orderBy: orderBy === "date_asc" ? { date: "asc" } : { std: "desc" },
    ...(typeof take === "number" ? { take } : {}),
  });
}

export async function getFlightById(id: string): Promise<FlightWithCreator | null> {
  if (USE_MOCK_DB) {
    const flight = mockFlights.find((f) => f.id === id);
    if (!flight) return null;
    const creator = mockUsers.find((u) => u.id === flight.createdById);
    return { ...flight, createdBy: { name: creator?.name ?? "Unknown" } };
  }

  return prisma.flightOperation.findUnique({
    where: { id },
    include: { createdBy: { select: { name: true } } },
  });
}

export async function getLatestFlightByNumber(
  flightNumber: string
): Promise<FlightOperation | null> {
  if (USE_MOCK_DB) {
    const q = flightNumber.toLowerCase();
    const matches = mockFlights
      .filter((f) => f.flightNumber.toLowerCase() === q)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
    return matches[0] ?? null;
  }

  return prisma.flightOperation.findFirst({
    where: { flightNumber: { equals: flightNumber, mode: "insensitive" } },
    orderBy: { date: "desc" },
  });
}

export async function createFlight(
  data: Prisma.FlightOperationUncheckedCreateInput
): Promise<FlightOperation> {
  if (USE_MOCK_DB) {
    const timestamp = new Date();
    const flight: FlightOperation = {
      id: generateId("flight"),
      flightNumber: data.flightNumber,
      date: new Date(data.date),
      station: data.station,
      std: new Date(data.std),
      atd: data.atd ? new Date(data.atd) : null,
      airborneTime: data.airborneTime ? new Date(data.airborneTime) : null,
      touchdown: data.touchdown ? new Date(data.touchdown) : null,
      ata: data.ata ? new Date(data.ata) : null,
      origin: data.origin,
      destination: data.destination,
      distanceKm: data.distanceKm ?? null,
      businessPax: data.businessPax ?? 0,
      economyPax: data.economyPax ?? 0,
      infantPax: data.infantPax ?? 0,
      transitPax: (data.transitPax ?? []) as Prisma.JsonValue,
      delayCodes: (data.delayCodes as FlightOperation["delayCodes"]) ?? [],
      delayMinutes: data.delayMinutes ?? 0,
      delayNarrative: data.delayNarrative ?? null,
      supplementaryInfo: data.supplementaryInfo ?? null,
      totalBags: data.totalBags ?? 0,
      totalBagsWeightKg: data.totalBagsWeightKg ?? 0,
      fuelUpliftedLitres: data.fuelUpliftedLitres ?? 0,
      blockFuelLitres: data.blockFuelLitres ?? 0,
      fuelRemainingLitres: data.fuelRemainingLitres ?? 0,
      cargoDescription: data.cargoDescription ?? null,
      cargoWeightKg: data.cargoWeightKg ?? 0,
      documents: (data.documents ?? []) as Prisma.JsonValue,
      createdById: data.createdById,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    mockFlights.push(flight);
    return flight;
  }

  return prisma.flightOperation.create({ data });
}

export async function listNotificationsForUser(params: {
  role: UserRole;
  userId: string;
}): Promise<NotificationWithMeta[]> {
  const { role, userId } = params;

  if (USE_MOCK_DB) {
    return mockNotifications
      .filter((n) => n.targetRole === null || n.targetRole === role)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((n) => {
        const author = mockUsers.find((u) => u.id === n.authorId);
        return {
          ...n,
          author: { name: author?.name ?? "Unknown" },
          reads: mockNotificationReads.filter(
            (r) => r.notificationId === n.id && r.userId === userId
          ),
        };
      });
  }

  return prisma.notification.findMany({
    where: { OR: [{ targetRole: null }, { targetRole: role }] },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true } },
      reads: { where: { userId } },
    },
  });
}

export async function createNotification(data: {
  title: string;
  body: string;
  priority: Notification["priority"];
  targetRole?: UserRole | null;
  authorId: string;
}): Promise<Notification> {
  if (USE_MOCK_DB) {
    const notification: Notification = {
      id: generateId("notif"),
      title: data.title,
      body: data.body,
      priority: data.priority,
      authorId: data.authorId,
      targetRole: data.targetRole ?? null,
      createdAt: new Date(),
    };
    mockNotifications.push(notification);
    return notification;
  }

  return prisma.notification.create({
    data: {
      title: data.title,
      body: data.body,
      priority: data.priority,
      targetRole: data.targetRole ?? null,
      authorId: data.authorId,
    },
  });
}

export async function markNotificationRead(params: {
  notificationId: string;
  userId: string;
}): Promise<void> {
  const { notificationId, userId } = params;

  if (USE_MOCK_DB) {
    const exists = mockNotificationReads.some(
      (r) => r.notificationId === notificationId && r.userId === userId
    );
    if (!exists) {
      mockNotificationReads.push({
        id: generateId("read"),
        notificationId,
        userId,
        readAt: new Date(),
      });
    }
    return;
  }

  await prisma.notificationRead.upsert({
    where: { notificationId_userId: { notificationId, userId } },
    create: { notificationId, userId },
    update: {},
  });
}

export async function getUserById(id: string): Promise<User | null> {
  if (USE_MOCK_DB) {
    return mockUsers.find((u) => u.id === id) ?? null;
  }
  return prisma.user.findUnique({ where: { id } });
}

export async function getUserByEmail(email: string): Promise<User | null> {
  if (USE_MOCK_DB) {
    return mockUsers.find((u) => u.email === email) ?? null;
  }
  return prisma.user.findUnique({ where: { email } });
}

export type ListSafetyReportsOptions = {
  station?: string;
  type?: SafetyReportType;
  dateGte?: Date;
  dateLte?: Date;
  take?: number;
};

export type SafetyByStationRow = {
  station: string;
} & Record<string, string | number>;

function nextSafetyReportNumber(station: string): string {
  const day = new Date();
  const y = day.getFullYear();
  const m = String(day.getMonth() + 1).padStart(2, "0");
  const d = String(day.getDate()).padStart(2, "0");
  const seq = String(mockSafetyReports.length + 1).padStart(3, "0");
  return `SR-${station.toUpperCase()}-${y}${m}${d}-${seq}`;
}

export async function listSafetyReports(
  options: ListSafetyReportsOptions = {}
): Promise<SafetyReport[]> {
  const { station, type, dateGte, dateLte, take } = options;

  if (USE_MOCK_DB) {
    let reports = [...mockSafetyReports];
    if (station) reports = reports.filter((r) => r.station === station);
    if (type) reports = reports.filter((r) => r.type === type);
    if (dateGte) reports = reports.filter((r) => r.createdAt.getTime() >= dateGte.getTime());
    if (dateLte) reports = reports.filter((r) => r.createdAt.getTime() <= dateLte.getTime());
    reports.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return typeof take === "number" ? reports.slice(0, take) : reports;
  }

  const where: Prisma.SafetyReportWhereInput = {
    station: station || undefined,
    type: type || undefined,
  };
  if (dateGte || dateLte) {
    where.createdAt = {
      ...(dateGte ? { gte: dateGte } : {}),
      ...(dateLte ? { lte: dateLte } : {}),
    };
  }

  return prisma.safetyReport.findMany({
    where,
    orderBy: { createdAt: "desc" },
    ...(typeof take === "number" ? { take } : {}),
  });
}

export async function createSafetyReport(data: {
  type: SafetyReportType;
  station: string;
  severity?: SafetyReport["severity"];
  title: string;
  summary: string | null;
  payload?: Prisma.InputJsonValue;
  flightNumber?: string | null;
  location?: string | null;
  occurredAt?: Date | null;
  status?: SafetyReport["status"];
  submittedById: string;
  reportNumber?: string;
}): Promise<SafetyReport> {
  if (USE_MOCK_DB) {
    const timestamp = new Date();
    const report: SafetyReport = {
      id: generateId("safety"),
      reportNumber: data.reportNumber || nextSafetyReportNumber(data.station),
      type: data.type,
      status: data.status ?? "SUBMITTED",
      station: data.station.toUpperCase(),
      severity: data.severity ?? null,
      title: data.title,
      summary: data.summary,
      payload: (data.payload ?? {}) as Prisma.JsonValue,
      flightNumber: data.flightNumber ?? null,
      location: data.location ?? null,
      occurredAt: data.occurredAt ?? null,
      submittedById: data.submittedById,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    mockSafetyReports.push(report);
    return report;
  }

  const station = data.station.toUpperCase();
  const day = new Date();
  const stamp = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, "0")}${String(day.getDate()).padStart(2, "0")}`;
  const count = await prisma.safetyReport.count({
    where: {
      station,
      createdAt: {
        gte: new Date(day.getFullYear(), day.getMonth(), day.getDate()),
      },
    },
  });
  const reportNumber =
    data.reportNumber || `SR-${station}-${stamp}-${String(count + 1).padStart(3, "0")}`;

  return prisma.safetyReport.create({
    data: {
      reportNumber,
      type: data.type,
      status: data.status ?? "SUBMITTED",
      station,
      severity: data.severity ?? null,
      title: data.title,
      summary: data.summary,
      payload: data.payload ?? {},
      flightNumber: data.flightNumber ?? null,
      location: data.location ?? null,
      occurredAt: data.occurredAt ?? null,
      submittedById: data.submittedById,
    },
  });
}

/** Stacked-bar series: one row per station with counts per report type. */
export async function aggregateSafetyByStation(options: {
  dateGte?: Date;
  dateLte?: Date;
}): Promise<SafetyByStationRow[]> {
  const reports = await listSafetyReports({
    dateGte: options.dateGte,
    dateLte: options.dateLte,
  });

  const byStation = new Map<string, Record<string, number>>();

  for (const report of reports) {
    if (!byStation.has(report.station)) {
      const empty: Record<string, number> = {};
      for (const t of SAFETY_REPORT_TYPES) empty[t] = 0;
      byStation.set(report.station, empty);
    }
    const row = byStation.get(report.station)!;
    row[report.type] = (row[report.type] || 0) + 1;
  }

  return Array.from(byStation.entries())
    .map(([station, counts]) => ({ station, ...counts }))
    .sort((a, b) => a.station.localeCompare(b.station));
}
