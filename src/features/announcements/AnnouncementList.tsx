import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { listAnnouncements } from "./api.ts";
import type { AnnouncementListRow } from "./api.ts";

type AnnouncementListProps = {
  canWrite: boolean;
  siteScope: SiteScopeMode;
  newPath: string;
};

type AnnouncementLoad = {
  siteId: string | null;
  page: number;
  rows: AnnouncementListRow[];
  hasMore: boolean;
  error: string | null;
};

const columns: readonly DataTableColumn<AnnouncementListRow>[] = [
  { key: "site", header: "Şantiye", cell: (row) => row.siteName },
  { key: "title", header: "Başlık", cell: (row) => row.title },
  { key: "body", header: "Metin", wrap: true, cell: (row) => row.body },
  { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.createdAt) },
];

export function AnnouncementList({ canWrite, siteScope, newPath }: AnnouncementListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<AnnouncementLoad | null>(null);
  const listActive = scope.siteId !== undefined && !(siteScope === "member" && scope.siteId === null);
  const matched =
    load !== null && listActive && load.siteId === scope.siteId && load.page === scope.page
      ? load
      : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const error = matched?.error ?? null;

  useEffect(() => {
    if (scope.siteId === undefined) {
      return;
    }
    if (siteScope === "member" && scope.siteId === null) {
      return;
    }
    const siteId = scope.siteId;
    const page = scope.page;
    let cancelled = false;
    void listAnnouncements(siteId, page)
      .then((result) => {
        if (cancelled) {
          return;
        }
        setLoad({ siteId, page, rows: result.rows, hasMore: result.hasMore, error: null });
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setLoad({
          siteId,
          page,
          rows: [],
          hasMore: false,
          error: caught instanceof Error ? caught.message : "Duyurular alınamadı.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [scope.page, scope.siteId, siteScope]);

  const showFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-heading font-semibold">Duyurular</h1>
        {canWrite ? (
          <Button className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
            Yeni duyuru
          </Button>
        ) : null}
      </div>
      {notice ? (
        <Toast
          tone="success"
          message={notice}
          onClose={() => navigate(location.pathname + location.search, { replace: true })}
        />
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
          description="Duyuru, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showFilter ? (
            <div className="max-w-xl">
              <ChoiceField
                id="duyuru-santiye"
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => scope.setSite(event.target.value)}
              >
                {siteScope === "admin" ? <option value="">Tüm duyurular</option> : null}
                {scope.sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </ChoiceField>
            </div>
          ) : scope.siteName ? (
            <p className="text-body">Şantiye: {scope.siteName}</p>
          ) : null}
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          {loading ? (
            <Spinner />
          ) : error ? (
            <p role="alert" className="text-body text-danger">
              {error}
            </p>
          ) : rows.length === 0 ? (
            <EmptyState
              title="Henüz duyuru yok."
              description={
                canWrite ? "Yeni duyuru ekleyin." : "Duyuru yazıldığında burada görünür."
              }
            />
          ) : (
            <>
              <DataTable
                caption="Duyuru listesi"
                columns={columns}
                rows={rows}
                getRowKey={(row) => row.id}
              />
              {scope.page > 0 || hasMore ? (
                <ListPager
                  page={scope.page}
                  hasMore={hasMore}
                  onPrevious={() => scope.setPage(scope.page - 1)}
                  onNext={() => scope.setPage(scope.page + 1)}
                />
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}
