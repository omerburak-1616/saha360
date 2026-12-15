import type { ReactNode } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import type { UserRole } from "../../types/database.ts";
import type { SiteScope, SiteScopeMode } from "../sites/useSiteScope.ts";
import { isgPath } from "./api.ts";
import { ISG_DISCLAIMER } from "./useIsgFilter.ts";

const SECTIONS = [
  { key: "checklists", label: "Kontrol listesi" },
  { key: "hazards", label: "Tehlike" },
  { key: "incidents", label: "Olay" },
  { key: "actions", label: "Düzeltici iş" },
] as const;

export function IsgDisclaimer() {
  return <p className="text-helper text-muted">{ISG_DISCLAIMER}</p>;
}

export function IsgSectionNav({ role }: { role: UserRole }) {
  const [params] = useSearchParams();
  const site = params.get("santiye");
  const paths = isgPath(role);
  return (
    <nav aria-label="İş güvenliği bölümleri" className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      {SECTIONS.map((section) => {
        const path = paths[section.key];
        const to = site ? `${path}?santiye=${encodeURIComponent(site)}` : path;
        return (
          <NavLink
            key={section.key}
            to={to}
            className={({ isActive }) =>
              [
                "block rounded-card px-4 py-2 text-body hover:bg-canvas",
                isActive ? "bg-canvas font-semibold" : "",
              ].join(" ")
            }
          >
            {section.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

type IsgListShellProps = {
  title: string;
  role: UserRole;
  siteScope: SiteScopeMode;
  scope: SiteScope;
  statusId: string;
  status: string;
  statusOptions: readonly { value: string; label: string }[];
  onStatus: (value: string) => void;
  newPath: string | null;
  newLabel: string;
  onNew: () => void;
  notice: string | null;
  onNoticeClose: () => void;
  actionNotice: string | null;
  onActionNoticeClose: () => void;
  actionError: string | null;
  loading: boolean;
  error: string | null;
  empty: boolean;
  emptyDescription: string;
  page: number;
  hasMore: boolean;
  onPrevious: () => void;
  onNext: () => void;
  children: ReactNode;
};

export function IsgListShell({
  title,
  role,
  siteScope,
  scope,
  statusId,
  status,
  statusOptions,
  onStatus,
  newPath,
  newLabel,
  onNew,
  notice,
  onNoticeClose,
  actionNotice,
  onActionNoticeClose,
  actionError,
  loading,
  error,
  empty,
  emptyDescription,
  page,
  hasMore,
  onPrevious,
  onNext,
  children,
}: IsgListShellProps) {
  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-heading font-semibold">{title}</h1>
        {newPath ? (
          <Button className="w-full sm:w-auto" onClick={onNew}>
            {newLabel}
          </Button>
        ) : null}
      </div>
      <IsgSectionNav role={role} />
      <IsgDisclaimer />
      {notice ? <Toast tone="success" message={notice} onClose={onNoticeClose} /> : null}
      {actionNotice ? (
        <Toast tone="success" message={actionNotice} onClose={onActionNoticeClose} />
      ) : null}
      {actionError ? (
        <p role="alert" className="text-body text-danger">
          {actionError}
        </p>
      ) : null}
      {scope.sitesError ? (
        <p role="alert" className="text-body text-danger">
          {scope.sitesError}
        </p>
      ) : waiting ? (
        <Spinner />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          title="Bağlı şantiye yok."
          description="Kayıt, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          <div className="grid max-w-xl gap-4">
            {showSiteFilter ? (
              <ChoiceField
                id={`${statusId}-santiye`}
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => scope.setSite(event.target.value)}
              >
                {siteScope === "admin" ? <option value="">Tüm şantiyeler</option> : null}
                {scope.sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </ChoiceField>
            ) : scope.siteName ? (
              <p className="text-body">Şantiye: {scope.siteName}</p>
            ) : null}
            <ChoiceField
              id={statusId}
              label="Durum"
              value={status}
              onChange={(event) => onStatus(event.target.value)}
            >
              <option value="">Tümü</option>
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </ChoiceField>
          </div>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          {loading ? (
            <Spinner />
          ) : error ? (
            <p role="alert" className="text-body text-danger">
              {error}
            </p>
          ) : empty ? (
            <EmptyState title="Bu şantiyede kayıt yok." description={emptyDescription} />
          ) : (
            <>
              {children}
              {page > 0 || hasMore ? (
                <ListPager
                  page={page}
                  hasMore={hasMore}
                  onPrevious={onPrevious}
                  onNext={onNext}
                />
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}
