import type { ReactNode } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { FilterBar } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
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
  return (
    <p className="flex items-center gap-2 text-helper text-muted">
      <Icon name="info" className="size-4" />
      {ISG_DISCLAIMER}
    </p>
  );
}

export function IsgSectionNav({ role }: { role: UserRole }) {
  const [params] = useSearchParams();
  const site = params.get("santiye");
  const paths = isgPath(role);
  return (
    <nav aria-label="İş güvenliği bölümleri" className="grid grid-cols-2 gap-1 rounded-card border border-line bg-surface p-1 sm:flex">
      {SECTIONS.map((section) => {
        const path = paths[section.key];
        const to = site ? `${path}?santiye=${encodeURIComponent(site)}` : path;
        return (
          <NavLink
            key={section.key}
            to={to}
            className={({ isActive }) =>
              [
                "flex min-h-11 items-center justify-center rounded-card px-4 text-center text-helper font-semibold transition-colors duration-150",
                isActive ? "bg-accent-soft text-accent" : "text-muted hover:bg-canvas hover:text-ink",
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
  onActionErrorClose: () => void;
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
  onActionErrorClose,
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
      <PageHeader title={title}>
        {newPath ? (
          <Button icon="plus" className="w-full sm:w-auto" onClick={onNew}>
            {newLabel}
          </Button>
        ) : null}
      </PageHeader>
      <IsgSectionNav role={role} />
      <IsgDisclaimer />
      {notice ? <Toast tone="success" message={notice} onClose={onNoticeClose} /> : null}
      {actionNotice ? (
        <Toast tone="success" message={actionNotice} onClose={onActionNoticeClose} />
      ) : null}
      {actionError ? (
        <Toast tone="danger" message={actionError} onClose={onActionErrorClose} />
      ) : null}
      {scope.sitesError ? (
        <Alert>{scope.sitesError}</Alert>
      ) : waiting ? (
        <Skeleton />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          title="Bağlı şantiye yok."
          description="Kayıt, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          <FilterBar>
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
              <p className="text-body text-muted">
              Şantiye: <span className="font-semibold text-ink">{scope.siteName}</span>
            </p>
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
          </FilterBar>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          {loading ? (
            <Skeleton />
          ) : error ? (
            <Alert>{error}</Alert>
          ) : empty ? (
            <EmptyState
              title={
                status !== ""
                  ? "Bu filtrede kayıt yok."
                  : scope.siteId
                    ? "Bu şantiyede kayıt yok."
                    : "Henüz kayıt yok."
              }
              description={emptyDescription}
              action={
                newPath ? (
                  <Button icon="plus" onClick={onNew}>
                    {newLabel}
                  </Button>
                ) : undefined
              }
            />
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
