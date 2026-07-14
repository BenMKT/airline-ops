import { Suspense } from "react";
import LoginPage from "./page-content";
import { Skeleton } from "@/components/ui/skeleton";

const oauthOptions = {
  google: Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET),
  microsoft: Boolean(
    process.env.AUTH_AZURE_AD_CLIENT_ID && process.env.AUTH_AZURE_AD_CLIENT_SECRET
  ),
};

export default function LoginPageWrapper() {
  return (
    <Suspense fallback={<Skeleton className="min-h-screen w-full" />}>
      <LoginPage oauth={oauthOptions} />
    </Suspense>
  );
}
