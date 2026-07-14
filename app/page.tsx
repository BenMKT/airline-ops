import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plane, BarChart3, Radar, MessageSquare } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ug-black text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded bg-ug-yellow text-ug-black font-display text-xl"
            >
              UR
            </Link>
            <span className="font-display text-2xl tracking-wider">OPS</span>
          </div>
          <Button asChild>
            <Link href="/login">Staff Sign In</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="font-display text-6xl md:text-8xl leading-none mb-6">
          GROUND OPS<br />
          <span className="text-ug-yellow">REIMAGINED</span>
        </h1>
        <p className="text-xl text-white/70 max-w-2xl mx-auto mb-10">
          The complete platform for Uganda Airlines station operations — from flight data entry to
          real-time radar tracking and AI-powered analytics.
        </p>
        <Button size="lg" asChild>
          <Link href="/login">Access Operations Portal</Link>
        </Button>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Plane, title: "Flight Operations", desc: "Capture STD, ATD, pax, delays, bags & fuel in one form", color: "bg-ug-yellow text-ug-black" },
          { icon: BarChart3, title: "Station Analytics", desc: "OTP trends, delay breakdown, RASK & fuel variance", color: "bg-white text-ug-black" },
          { icon: Radar, title: "Live Radar", desc: "Track flights in real time via FlightRadar24 integration", color: "bg-ug-red text-white" },
          { icon: MessageSquare, title: "AI Assistant", desc: "Ask ops questions in plain language, get instant answers", color: "bg-ug-yellow text-ug-black" },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-white/10 p-6 bg-white/5">
            <div className={`inline-flex h-12 w-12 items-center justify-center rounded-lg mb-4 ${item.color}`}>
              <item.icon className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl mb-2">{item.title}</h3>
            <p className="text-sm text-white/60">{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
