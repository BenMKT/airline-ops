"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Plane,
  BarChart3,
  Radar,
  MessageSquare,
  User,
  Menu,
  X,
  LogOut,
  Bell,
  ExternalLink,
  Library,
  Shield,
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMockMode } from "@/components/providers";

const SHAREPOINT_URL = "https://www.ugandairlines.com";

type NavItem = {
  href: string;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  live?: boolean;
  external?: boolean;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/flights/new", label: "Enter Flight", shortLabel: "Flight", icon: Plane },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/tracking", label: "Live Radar", shortLabel: "Radar", icon: Radar, live: true },
  { href: "/safety", label: "Safety", shortLabel: "Safety", icon: Shield },
  { href: "/chat", label: "AI Assistant", shortLabel: "AI", icon: MessageSquare },
  { href: "/profile", label: "Profile", icon: User },
  {
    href: SHAREPOINT_URL,
    label: "Manuals",
    icon: Library,
    external: true,
  },
];

function NavLink({
  item,
  active,
  onNavigate,
  className,
  compact,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
  className?: string;
  compact?: boolean;
}) {
  const Icon = item.icon;
  const label = compact ? item.shortLabel || item.label : item.label;
  const classes = cn(
    "flex items-center gap-1.5 rounded-md px-2.5 xl:px-3 py-2 text-sm font-medium transition-colors",
    item.external
      ? "border border-signal/60 text-signal hover:bg-signal hover:text-signal-fg"
      : active
        ? "bg-signal text-signal-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
        : "text-white/80 hover:text-white hover:bg-white/10",
    className
  );

  const content = (
    <>
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{label}</span>
      {item.live && (
        <span className="ml-0.5 h-2 w-2 shrink-0 rounded-full bg-alert pulse-live" title="Live" />
      )}
      {item.external && <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />}
    </>
  );

  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={classes}
        title="Open Manuals"
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={item.href} onClick={onNavigate} className={classes}>
      {content}
    </Link>
  );
}

export function AppNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isMockMode = useMockMode();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const [unreadCount, setUnreadCount] = useState(0);

  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    fetch("/api/notifications?unreadOnly=true")
      .then((r) => r.json())
      .then((d) => setUnreadCount(d.unreadCount ?? 0))
      .catch(() => {});
  }, [pathname]);

  function handleSignOut() {
    if (isMockMode) {
      window.location.href = "/login";
      return;
    }
    void signOut({ callbackUrl: "/login" });
  }

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-ink text-white">
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex items-center gap-3 xl:gap-6 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md bg-signal text-signal-fg font-display text-lg sm:text-xl">
              UR
            </span>
            <span className="font-display text-xl sm:text-2xl tracking-wider hidden sm:block">
              OPS
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-wrap min-w-0">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={!item.external && pathname.startsWith(item.href)}
                compact
              />
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link href="/profile" className="relative hidden sm:block">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-alert text-[10px] font-bold text-alert-fg">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-signal">
                <Avatar className="h-8 w-8 sm:h-9 sm:w-9 border-2 border-signal">
                  <AvatarFallback className="bg-ink-soft text-signal text-xs sm:text-sm">
                    {initials || "UR"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden md:block text-sm font-medium max-w-32 truncate">
                  {session?.user?.name}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link href="/profile">Profile & Notifications</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href={SHAREPOINT_URL} target="_blank" rel="noopener noreferrer">
                  <Library className="mr-2 h-4 w-4" />
                  Manuals
                  <ExternalLink className="ml-auto h-3 w-3 opacity-60" />
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-white hover:bg-white/10"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <div className="brand-rail" />

      {mobileOpen && (
        <nav className="lg:hidden border-t border-white/10 px-3 sm:px-4 py-3 space-y-1 max-h-[calc(100svh-3.5rem)] overflow-y-auto bg-ink">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={!item.external && pathname.startsWith(item.href)}
              onNavigate={() => setMobileOpen(false)}
              className="py-2.5 w-full"
            />
          ))}
          <Link
            href="/profile"
            onClick={() => setMobileOpen(false)}
            className="sm:hidden flex items-center gap-1.5 rounded-md px-2.5 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10"
          >
            <Bell className="h-4 w-4" />
            Notifications
            {unreadCount > 0 && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-alert px-1.5 text-[10px] font-bold">
                {unreadCount}
              </span>
            )}
          </Link>
        </nav>
      )}
    </header>
  );
}
