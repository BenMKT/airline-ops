import { Suspense } from "react";
import { TrackingPageClient } from "@/components/tracking/tracking-page";
import { Skeleton } from "@/components/ui/skeleton";

export default function TrackingPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[calc(100vh-4rem)] w-full" />}>
      <TrackingPageClient />
    </Suspense>
  );
}
