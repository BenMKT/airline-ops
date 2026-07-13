import { AppNav } from "@/components/layout/app-nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-ug-gray/30">
      <AppNav />
      <main className="flex-1">{children}</main>
    </div>
  );
}
