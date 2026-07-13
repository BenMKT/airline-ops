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
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl">Staff Profile</h1>
        {isManager && (
          <Button asChild>
            <Link href="/profile/notifications/new">Compose Notification</Link>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-3xl">{user.name}</CardTitle>
              <p className="text-muted-foreground">{user.role.replace(/_/g, " ")}</p>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ug-yellow text-ug-black font-display text-2xl">
              {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="outline">ID: {user.employeeId}</Badge>
              <Badge variant="secondary">Badge: {user.badgeNumber}</Badge>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building className="h-4 w-4" />
              {user.department} — {user.station}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="h-4 w-4" />
              {user.email}
            </div>
            {user.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                {user.phone}
              </div>
            )}
            {user.supervisor && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <UserCheck className="h-4 w-4" />
                Supervisor: {user.supervisor}
              </div>
            )}
            {user.hireDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                Hired: {user.hireDate.toLocaleDateString()}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div>
        <h2 className="font-display text-2xl mb-4">Management Notifications</h2>
        <NotificationsList notifications={enriched} />
      </div>
    </div>
  );
}
