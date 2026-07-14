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
  icon: React.ComponentType<{ className?: string }>;
  live?: boolean;
  external?: boolean;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/flights/new", label: "Enter Flight", icon: Plane },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/tracking", label: "Live Radar", icon: Radar, live: true },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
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
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
  className?: string;
}) {
  const Icon = item.icon;
  const classes = cn(
    "flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
    item.external
      ? "border border-ug-yellow/50 text-ug-yellow hover:bg-ug-yellow hover:text-ug-black"
      : active
        ? "bg-ug-yellow text-ug-black"
        : "text-white/80 hover:text-white hover:bg-white/10",
    className
  );

  const content = (
    <>
      <Icon className="h-4 w-4" />
      {item.label}
      {item.live && (
        <span className="ml-1 h-2 w-2 rounded-full bg-ug-red pulse-live" title="Live" />
      )}
      {item.external && <ExternalLink className="h-3 w-3 opacity-80" />}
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
  const [unreadCount, setUnreadCount] = useState(0);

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
    <header className="sticky top-0 z-50 bg-ug-black text-white border-b-2 border-ug-yellow">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-6 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded bg-ug-yellow text-ug-black font-display text-xl"
            >
              UR
            </Link>
            <span className="font-display text-2xl tracking-wider hidden sm:block">OPS</span>
          </div>

          <nav className="hidden lg:flex items-center gap-1 flex-wrap">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={!item.external && pathname.startsWith(item.href)}
              />
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link href="/profile" className="relative hidden sm:block">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ug-red text-[10px] font-bold">
                  {unreadCount}
                </span>
              )}
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ug-yellow">
                <Avatar className="h-9 w-9 border-2 border-ug-yellow">
                  <AvatarFallback>{initials || "UR"}</AvatarFallback>
                </Avatar>
                <span className="hidden md:block text-sm font-medium">{session?.user?.name}</span>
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
            className="lg:hidden text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t border-white/10 px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={!item.external && pathname.startsWith(item.href)}
              onNavigate={() => setMobileOpen(false)}
              className="py-2.5"
            />
          ))}
        </nav>
      )}
    </header>
  );
}
