import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { isUuid } from "../../lib/input.ts";
import { readPage } from "../../lib/pagination.ts";
import { listSiteChoices } from "./api.ts";
import type { SiteChoice } from "./api.ts";

export type SiteScopeMode = "admin" | "member";

export type SiteScope = {
  sites: readonly SiteChoice[];
  hasMoreSites: boolean;
  sitesLoading: boolean;
  sitesError: string | null;
  siteId: string | null | undefined;
  siteName: string | null;
  page: number;
  setSite: (siteId: string) => void;
  setPage: (page: number) => void;
};

export function useSiteScope(mode: SiteScopeMode): SiteScope {
  const [params, setParams] = useSearchParams();
  const { state: locationState } = useLocation();
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [sitesLoading, setSitesLoading] = useState(true);
  const [sitesError, setSitesError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listSiteChoices()
      .then((result) => {
        if (cancelled) {
          return;
        }
        setSites(result.rows);
        setHasMoreSites(result.hasMore);
        setSitesError(null);
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setSitesError(error instanceof Error ? error.message : "Şantiyeler alınamadı.");
      })
      .finally(() => {
        if (!cancelled) {
          setSitesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const paramSite = params.get("santiye");

  useEffect(() => {
    if (mode !== "member" || sitesLoading || sitesError || sites.length === 0) {
      return;
    }
    if (paramSite && sites.some((site) => site.id === paramSite)) {
      return;
    }
    const next = new URLSearchParams(params);
    next.set("santiye", sites[0].id);
    next.delete("sayfa");
    // Kayıt sonrası taşınan bildirim, şantiye adrese eklenirken kaybolmasın.
    setParams(next, { replace: true, state: locationState });
  }, [locationState, mode, paramSite, params, setParams, sites, sitesError, sitesLoading]);

  const page = readPage(params);
  let siteId: string | null | undefined;
  if (mode === "admin") {
    if (paramSite && isUuid(paramSite) && sitesLoading) {
      siteId = undefined;
    } else if (
      paramSite &&
      isUuid(paramSite) &&
      sites.some((site) => site.id === paramSite)
    ) {
      siteId = paramSite;
    } else {
      siteId = null;
    }
  } else if (sitesLoading || sitesError) {
    siteId = undefined;
  } else if (sites.length === 0) {
    siteId = null;
  } else if (paramSite && sites.some((site) => site.id === paramSite)) {
    siteId = paramSite;
  } else {
    siteId = undefined;
  }

  const siteName = sites.find((site) => site.id === siteId)?.name ?? null;

  function setSite(nextSite: string) {
    const next = new URLSearchParams(params);
    if (nextSite === "") {
      next.delete("santiye");
    } else {
      next.set("santiye", nextSite);
    }
    next.delete("sayfa");
    setParams(next, { replace: true });
  }

  function setPage(nextPage: number) {
    const next = new URLSearchParams(params);
    if (nextPage <= 0) {
      next.delete("sayfa");
    } else {
      next.set("sayfa", String(nextPage + 1));
    }
    setParams(next, { replace: true });
  }

  return {
    sites,
    hasMoreSites,
    sitesLoading,
    sitesError,
    siteId,
    siteName,
    page,
    setSite,
    setPage,
  };
}
