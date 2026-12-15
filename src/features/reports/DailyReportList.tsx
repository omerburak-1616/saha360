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
import { hasDailyReport, listDailyReports, todayIsoDate } from "./api.ts";
import type { DailyReportListRow } from "./api.ts";

type DailyReportListProps = {
  canWrite: boolean;
  siteScope: SiteScopeMode;
  newPath: string;
};

type ReportLoad = {
  siteId: string | null;
  page: number;
  rows: DailyReportListRow[];
  hasMore: boolean;
  hasToday: boolean | null;
  error: string | null;
};

const columns: readonly DataTableColumn<DailyReportListRow>[] = [
  { key: "site", header: "Şantiye", cell: (row) => row.siteName },
  { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.reportDate) },
  { key: "summary", header: "Özet", wrap: true, cell: (row) => row.summary },
];

export function DailyReportList({ canWrite, siteScope, newPath }: DailyReportListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<ReportLoad | null>(null);
  const listActive = scope.siteId !== undefined && !(siteScope === "member" && scope.siteId === null);
  const matched =
    load !== null && listActive && load.siteId === scope.siteId && load.page === scope.page
      ? load
      : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const hasToday = matched?.hasToday ?? null;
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
    void (async () => {
      try {
        const result = await listDailyReports(siteId, page);
        const today =
          siteId === null ? null : await hasDailyReport(siteId, todayIsoDate());
        if (cancelled) {
          return;
        }
        setLoad({
          siteId,
          page,
          rows: result.rows,
          hasMore: result.hasMore,
          hasToday: today,
          error: null,
        });
      } catch (caught: unknown) {
        if (cancelled) {
          return;
        }
        setLoad({
          siteId,
          page,
          rows: [],
          hasMore: false,
          hasToday: null,
          error: caught instanceof Error ? caught.message : "Faaliyet raporları alınamadı.",
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [scope.page, scope.siteId, siteScope]);

  const showFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const todayMissing = scope.siteId !== null && hasToday === false;

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-heading font-semibold">Faaliyet</h1>
        {canWrite ? (
          <Button className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
            Rapor yaz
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
          description="Faaliyet raporu, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showFilter ? (
            <div className="max-w-xl">
              <ChoiceField
                id="faaliyet-santiye"
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => scope.setSite(event.target.value)}
              >
                {siteScope === "admin" ? <option value="">Tüm raporlar</option> : null}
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
              title={
                scope.siteId ? "Bugün için faaliyet raporu yok." : "Henüz faaliyet raporu yok."
              }
              description={
                canWrite ? "Tarih ve özet yazın." : "Rapor yazıldığında burada görünür."
              }
            />
          ) : (
            <>
              {todayMissing ? <p className="text-body">Bugün için faaliyet raporu yok.</p> : null}
              <DataTable
                caption="Faaliyet raporları"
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
