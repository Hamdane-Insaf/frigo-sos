import { useEffect, useState } from "react";

import type { ReactNode } from "react";

import { SessionContext } from "./sessionContext";

import type { SessionState } from "./sessionContext";

import { initializeSession } from "./sessionManager";

interface SessionProviderProps {
  children: ReactNode;
}

export function SessionProvider({ children }: SessionProviderProps) {
  const [session, setSession] = useState<SessionState>({
    status: "loading",
    remaining: null,
  });

  useEffect(() => {
    let active = true;

    initializeSession()
      .then((data) => {
        if (active) {
          setSession({
            status: "ready",
            remaining: data.remaining,
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setSession({
            status: "error",
            remaining: null,
            message:
              error instanceof Error ? error.message : "Session indisponible.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SessionContext.Provider value={session}>
      {children}
    </SessionContext.Provider>
  );
}
