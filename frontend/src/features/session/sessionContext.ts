import { createContext, useContext } from "react";

export type SessionState =
  | {
      status: "loading";
      remaining: null;
    }
  | {
      status: "ready";
      remaining: number;
    }
  | {
      status: "error";
      remaining: null;
      message: string;
    };

export const SessionContext =
  createContext<SessionState | undefined>(undefined);

export function useSession(): SessionState {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error(
      "useSession doit être utilisé dans SessionProvider.",
    );
  }

  return context;
}