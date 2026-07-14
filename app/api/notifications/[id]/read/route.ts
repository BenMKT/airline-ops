import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { markNotificationRead } from "@/lib/data/repository";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  await markNotificationRead({
    notificationId: id,
    userId: session.user.id,
  });

  return NextResponse.json({ success: true });
}
