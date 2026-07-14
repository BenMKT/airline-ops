import type { Session } from "next-auth";
import { auth } from "@/auth";
import { USE_MOCK_DB } from "@/lib/data/repository";
import { mockCurrentUser } from "@/lib/data/mock-data";

/** Fixed demo session used when USE_MOCK_DB is on (server + client). */
export function getMockSession(): Session {
  return {
    user: {
      id: mockCurrentUser.id,
      name: mockCurrentUser.name,
      email: mockCurrentUser.email,
      role: mockCurrentUser.role,
      employeeId: mockCurrentUser.employeeId,
      station: mockCurrentUser.station,
    },
    expires: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
  };
}

/**
 * Returns the current session. In mock mode (USE_MOCK_DB) a fixed demo user is
 * returned so the app is fully usable without a real sign-in or database.
 * Otherwise this delegates to Auth.js `auth()`.
 */
export async function getSession(): Promise<Session | null> {
  if (USE_MOCK_DB) return getMockSession();
  return auth();
}
