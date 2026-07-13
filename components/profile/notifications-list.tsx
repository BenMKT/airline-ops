"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type Notification = {
  id: string;
  title: string;
  body: string;
  priority: string;
  authorName: string;
  createdAt: string;
  isRead: boolean;
};

export function NotificationsList({ notifications }: { notifications: Notification[] }) {
  const router = useRouter();

  async function markRead(id: string) {
    await fetch(`/api/notifications/${id}/read`, { method: "POST" });
    router.refresh();
  }

  if (notifications.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No notifications</p>;
  }

  return (
    <div className="space-y-3">
      {notifications.map((n) => (
        <button
          key={n.id}
          onClick={() => !n.isRead && markRead(n.id)}
          className={cn(
            "w-full text-left rounded-xl border p-4 transition-colors hover:bg-muted/50",
            n.priority === "URGENT" && "border-l-4 border-l-ug-red",
            !n.isRead && "bg-ug-yellow/5 border-ug-yellow/30"
          )}
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold">{n.title}</h3>
            <div className="flex gap-2 shrink-0">
              {n.priority === "URGENT" && <Badge variant="destructive">Urgent</Badge>}
              {!n.isRead && <Badge variant="default">New</Badge>}
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-2">{n.body}</p>
          <p className="text-xs text-muted-foreground">
            From {n.authorName} · {new Date(n.createdAt).toLocaleString()}
          </p>
        </button>
      ))}
    </div>
  );
}
