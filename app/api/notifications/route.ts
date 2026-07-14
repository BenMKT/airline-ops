import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listNotificationsForUser, createNotification } from "@/lib/data/repository";
import { notificationSchema } from "@/lib/validations/flight";
import type { UserRole } from "@prisma/client";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get("unreadOnly") === "true";

  const notifications = await listNotificationsForUser({
    role: session.user.role as UserRole,
    userId: session.user.id,
  });

  const enriched = notifications.map((n) => ({
    ...n,
    isRead: n.reads.length > 0,
  }));

  const unreadCount = enriched.filter((n) => !n.isRead).length;
  const filtered = unreadOnly ? enriched.filter((n) => !n.isRead) : enriched;

  return NextResponse.json({ notifications: filtered, unreadCount });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "GROUND_OPS_MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = notificationSchema.parse(body);

    const notification = await createNotification({
      title: parsed.title,
      body: parsed.body,
      priority: parsed.priority,
      targetRole: parsed.targetRole,
      authorId: session.user.id,
    });

    return NextResponse.json(notification, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid notification data" }, { status: 400 });
  }
}
