import { AppNav } from "@/components/layout/app-nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col ops-canvas">
      <AppNav />
      <main className="flex-1 w-full min-w-0">{children}</main>
    </div>
  );
}
