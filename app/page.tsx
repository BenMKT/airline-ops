import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plane, BarChart3, Radar, MessageSquare } from "lucide-react";

const features = [
  {
    icon: Plane,
    title: "Flight Operations",
    desc: "Capture STD, ATD, pax, delays, bags & fuel in one form",
  },
  {
    icon: BarChart3,
    title: "Station Analytics",
    desc: "OTP trends, delay breakdown, RASK & fuel variance",
  },
  {
    icon: Radar,
    title: "Live Radar",
    desc: "Track flights in real time via FlightRadar24 integration",
  },
  {
    icon: MessageSquare,
    title: "AI Assistant",
    desc: "Ask ops questions in plain language, get instant answers",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen ops-ink text-white overflow-x-hidden">
      <header className="relative z-20 border-b border-white/10">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-md bg-signal text-signal-fg font-display text-xl sm:text-2xl">
              UR
            </span>
            <span className="font-display text-xl sm:text-2xl tracking-wider truncate">OPS</span>
          </Link>
          <Button asChild size="sm" className="sm:h-10 sm:px-4 sm:text-sm">
            <Link href="/login">Staff Sign In</Link>
          </Button>
        </div>
        <div className="brand-rail" />
      </header>

      {/* Hero — brand first, one composition */}
      <section className="relative min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)] flex flex-col justify-center">
        <div className="absolute inset-0 ops-grid opacity-40 pointer-events-none" />
        <div
          className="pointer-events-none absolute inset-y-1/4 left-0 w-1/3 max-w-xs bg-linear-to-r from-signal/25 to-transparent light-streak"
          aria-hidden
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 py-16 sm:py-20 text-center animate-fade-up">
          <p className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl leading-none tracking-wide mb-4 sm:mb-6">
            <span className="text-signal">UR</span>
            <span className="text-white/90"> OPS</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl text-white/90 mb-4 sm:mb-5 tracking-wide">
            Ground Ops Reimagined
          </h1>
          <p className="text-base sm:text-lg text-white/65 max-w-xl mx-auto mb-8 sm:mb-10 px-1">
            Flight entry, live radar, and AI analytics for Uganda Airlines station teams.
          </p>
          <Button size="lg" asChild className="active:scale-[0.98] transition-transform">
            <Link href="/login">Access Operations Portal</Link>
          </Button>
        </div>
      </section>

      {/* Features — strip, not card grid */}
      <section className="relative z-10 border-t border-white/10 bg-ink/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-6 lg:gap-0">
            {features.map((item, i) => {
              const delayClass =
                i === 0
                  ? "animate-fade-up-delay-1"
                  : i === 1
                    ? "animate-fade-up-delay-2"
                    : "animate-fade-up-delay-3";
              return (
              <div
                key={item.title}
                className={`${delayClass} lg:px-6 lg:border-l lg:border-white/10 first:lg:border-l-0 first:lg:pl-0`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-signal/15 text-signal">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl">{item.title}</h2>
                </div>
                <p className="text-sm text-white/55 leading-relaxed pl-12 lg:pl-0">{item.desc}</p>
              </div>
              );
            })}
          </div>
        </div>
        <div className="stripe-drift h-1 w-full" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="font-display text-2xl sm:text-3xl text-white/90">Ready for the shift?</p>
          <Button asChild size="lg">
            <Link href="/login">Sign in to GOMS</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
