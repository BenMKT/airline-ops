import { getSession } from "@/lib/auth/session";
import { getUserById, listNotificationsForUser } from "@/lib/data/repository";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { NotificationsList } from "@/components/profile/notifications-list";
import { Mail, Phone, Building, Calendar, UserCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const user = await getUserById(session.user.id);

  if (!user) redirect("/login");

  const notifications = await listNotificationsForUser({
    role: user.role,
    userId: user.id,
  });

  const enriched = notifications.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    priority: n.priority,
    authorName: n.author.name,
    createdAt: n.createdAt.toISOString(),
    isRead: n.reads.length > 0,
  }));

  const isManager = user.role === "GROUND_OPS_MANAGER";

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-4 py-6 sm:py-8 space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-up">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">Staff Profile</h1>
          <span className="section-rule" />
        </div>
        {isManager && (
          <Button asChild className="w-full sm:w-auto">
            <Link href="/profile/notifications/new">Compose Notification</Link>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="px-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <CardTitle className="text-2xl sm:text-3xl truncate">{user.name}</CardTitle>
              <p className="text-muted-foreground text-sm sm:text-base">
                {user.role.replace(/_/g, " ")}
              </p>
            </div>
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-full bg-signal text-signal-fg font-display text-xl sm:text-2xl">
              {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline">ID: {user.employeeId}</Badge>
              <Badge variant="secondary">Badge: {user.badgeNumber}</Badge>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building className="h-4 w-4 shrink-0" />
              <span className="break-words">{user.department} — {user.station}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground min-w-0">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0" />
                {user.phone}
              </div>
            )}
            {user.supervisor && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <UserCheck className="h-4 w-4 shrink-0" />
                Supervisor: {user.supervisor}
              </div>
            )}
            {user.hireDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0" />
                Hired: {user.hireDate.toLocaleDateString()}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div>
        <h2 className="font-display text-xl sm:text-2xl mb-4">Management Notifications</h2>
        <NotificationsList notifications={enriched} />
      </div>
    </div>
  );
}
