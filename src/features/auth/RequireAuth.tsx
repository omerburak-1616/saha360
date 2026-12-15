import { useEffect } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase.ts";
import type { UserRole } from "../../types/database.ts";
import { shellPath, useSession } from "./session-state.ts";
import { AuthLoading } from "./session.tsx";

type RequireAuthProps = {
  allow: UserRole;
  children: ReactNode;
};

export function RequireAuth({ allow, children }: RequireAuthProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { status, profile, recovery } = useSession();

  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) {
        return;
      }
      void supabase.auth.getSession().then(({ data }) => {
        if (!data.session) {
          navigate("/giris", { replace: true });
        }
      });
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [navigate]);

  if (status === "loading") {
    return <AuthLoading />;
  }
  if (!profile) {
    return <Navigate to="/giris" replace state={{ from: location.pathname }} />;
  }
  if (recovery) {
    return <Navigate to="/sifre-yenile" replace />;
  }
  if (profile.role !== allow) {
    return <Navigate to={shellPath(profile.role)} replace />;
  }
  return children;
}
