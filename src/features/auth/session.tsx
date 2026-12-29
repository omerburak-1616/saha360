import { useEffect, useMemo, useRef, useState } from "react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { Outlet } from "react-router-dom";
import { Brand } from "../../components/layout/Brand.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { supabase } from "../../lib/supabase.ts";
import type { ProfileRow } from "../../types/database.ts";
import { fetchOwnProfile, signOut as closeAuthSession } from "./api.ts";
import { SessionContext } from "./session-state.ts";
import type { SessionContextValue, SessionStatus } from "./session-state.ts";

const RECOVERY_KEY = "saha360.passwordRecovery";

function passwordSetupRequested(event: AuthChangeEvent): boolean {
  if (event === "PASSWORD_RECOVERY") {
    return true;
  }
  if (sessionStorage.getItem(RECOVERY_KEY) === "1") {
    return true;
  }
  const hash = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : "";
  const search = window.location.search.startsWith("?")
    ? window.location.search.slice(1)
    : "";
  const type =
    new URLSearchParams(hash).get("type") ?? new URLSearchParams(search).get("type");
  if (type === "recovery" || type === "invite" || type === "signup") {
    return true;
  }
  return event === "SIGNED_IN" && window.location.pathname === "/sifre-yenile";
}

export function AuthLoading() {
  return (
    <div className="blueprint flex min-h-svh flex-col items-center justify-center gap-6 px-4">
      <Brand />
      <Spinner onBrand />
    </div>
  );
}

export function SessionProvider() {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeRef = useRef<string | null>(null);
  const profileCache = useRef<{ userId: string; profile: ProfileRow } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function apply(event: AuthChangeEvent, session: Session | null) {
      if (cancelled) {
        return;
      }
      if (
        (event === "TOKEN_REFRESHED" || event === "USER_UPDATED") &&
        session &&
        profileCache.current?.userId === session.user.id
      ) {
        return;
      }
      if (passwordSetupRequested(event)) {
        sessionStorage.setItem(RECOVERY_KEY, "1");
        setRecovery(true);
      }
      if (!session) {
        profileCache.current = null;
        sessionStorage.removeItem(RECOVERY_KEY);
        setRecovery(false);
        setProfile(null);
        setNotice(noticeRef.current);
        noticeRef.current = null;
        setStatus("anonymous");
        return;
      }

      const recovering = passwordSetupRequested(event);
      setRecovery(recovering);

      const cached = profileCache.current;
      if (cached?.userId === session.user.id) {
        setProfile(cached.profile);
        setStatus("ready");
        return;
      }

      setStatus("loading");
      try {
        const nextProfile = await fetchOwnProfile(session.user.id);
        if (cancelled) {
          return;
        }
        if (!nextProfile || !nextProfile.is_active) {
          noticeRef.current = nextProfile ? "Hesabınız pasif." : "Kayıt bulunamadı.";
          profileCache.current = null;
          setProfile(null);
          setNotice(noticeRef.current);
          setStatus("anonymous");
          await supabase.auth.signOut();
          return;
        }
        profileCache.current = { userId: session.user.id, profile: nextProfile };
        noticeRef.current = null;
        setNotice(null);
        setProfile(nextProfile);
        setStatus("ready");
      } catch (error) {
        if (cancelled) {
          return;
        }
        noticeRef.current =
          error instanceof Error ? error.message : "Kayıt bulunamadı.";
        profileCache.current = null;
        setProfile(null);
        setNotice(noticeRef.current);
        setStatus("anonymous");
        await supabase.auth.signOut();
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      window.setTimeout(() => {
        void apply(event, session);
      }, 0);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      status,
      profile,
      recovery,
      notice,
      clearNotice: () => {
        noticeRef.current = null;
        setNotice(null);
      },
      signOut: async () => {
        noticeRef.current = null;
        setNotice(null);
        sessionStorage.removeItem(RECOVERY_KEY);
        setRecovery(false);
        profileCache.current = null;
        setProfile(null);
        setStatus("anonymous");
        await closeAuthSession();
      },
      finishRecovery: () => {
        sessionStorage.removeItem(RECOVERY_KEY);
        setRecovery(false);
      },
    }),
    [notice, profile, recovery, status],
  );

  return (
    <SessionContext.Provider value={value}>
      <Outlet />
    </SessionContext.Provider>
  );
}
