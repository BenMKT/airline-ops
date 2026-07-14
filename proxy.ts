import { auth } from "@/auth";
import { NextResponse } from "next/server";

const USE_MOCK_DB =
  process.env.USE_MOCK_DB === "1" || process.env.USE_MOCK_DB === "true";

const publicRoutes = ["/", "/login", "/dashboard"];
const authRoutes = ["/login"];

export const proxy = auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const isPublic = publicRoutes.includes(nextUrl.pathname);
  const isAuthRoute = authRoutes.includes(nextUrl.pathname);
  const isApiAuth = nextUrl.pathname.startsWith("/api/auth");

  // Mock mode: skip Auth.js gatekeeping — session comes from getSession() / mock providers.
  if (USE_MOCK_DB) return NextResponse.next();

  if (isApiAuth) return NextResponse.next();

  if (isAuthRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
    return NextResponse.next();
  }

  if (!isLoggedIn && !isPublic) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && nextUrl.pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
