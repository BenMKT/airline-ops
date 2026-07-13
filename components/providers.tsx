"use client";

import { createContext, useContext } from "react";
import type { Session } from "next-auth";
import { SessionContext, SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

const MockModeContext = createContext(false);

/** True when the app is running on in-memory mock data (USE_MOCK_DB). */
export function useMockMode() {
  return useContext(MockModeContext);
}

type ProvidersProps = {
  children: React.ReactNode;
  /** When set (mock mode), skip Auth.js client fetches and serve this session. */
  mockSession?: Session | null;
};

export function Providers({ children, mockSession }: ProvidersProps) {
  const isMock = Boolean(mockSession);

  if (mockSession) {
    const value = {
      data: mockSession,
      status: "authenticated" as const,
      update: async () => mockSession,
    };

    return (
      <MockModeContext.Provider value={true}>
        <SessionContext.Provider value={value}>
          {children}
          <Toaster position="top-right" richColors />
        </SessionContext.Provider>
      </MockModeContext.Provider>
    );
  }

  return (
    <MockModeContext.Provider value={isMock}>
      <SessionProvider>
        {children}
        <Toaster position="top-right" richColors />
      </SessionProvider>
    </MockModeContext.Provider>
  );
}
