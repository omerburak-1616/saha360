import { createContext, useContext } from "react";
import type { ProfileRow, UserRole } from "../../types/database.ts";

export type SessionStatus = "loading" | "anonymous" | "ready";

export type SessionContextValue = {
  status: SessionStatus;
  profile: ProfileRow | null;
  recovery: boolean;
  notice: string | null;
  clearNotice: () => void;
  signOut: () => Promise<void>;
  finishRecovery: () => void;
};

export const SessionContext = createContext<SessionContextValue | null>(null);

export function shellPath(role: UserRole): "/admin" | "/sef" | "/calisan" {
  if (role === "admin") {
    return "/admin";
  }
  if (role === "santiye_sefi") {
    return "/sef";
  }
  return "/calisan";
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("Oturum bağlamı hazır değil.");
  }
  return value;
}
