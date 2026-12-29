import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { FilterBar, ScopeNote } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { deleteDailyReport, hasDailyReport, listDailyReports, todayIsoDate } from "./api.ts";
import type { DailyReportListRow } from "./api.ts";

type DailyReportListProps = {
  canWrite: boolean;
  siteScope: SiteScopeMode;
  newPath: string;
};

type ReportLoad = {
  siteId: string | null;
  page: number;
  reload: number;
  rows: DailyReportListRow[];
  hasMore: boolean;
  hasToday: boolean | null;
  error: string | null;
};

export function DailyReportList({ canWrite, siteScope, newPath }: DailyReportListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<ReportLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const listActive = scope.siteId !== undefined && !(siteScope === "member" && scope.siteId === null);
  const matched =
    load !== null &&
    listActive &&
    load.siteId === scope.siteId &&
    load.page === scope.page &&
    load.reload === reload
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
          reload,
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
          reload,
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
  }, [reload, scope.page, scope.siteId, siteScope]);

  async function onDelete(id: string) {
    setPendingId(id);
    setActionError(null);
    try {
      await deleteDailyReport(id);
      setActionNotice("Faaliyet raporu silindi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Faaliyet raporu silinemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: DataTableColumn<DailyReportListRow>[] = [
    {
      key: "date",
      header: "Tarih",
      kind: "primary",
      cell: (row) => (
        <span className="flex items-center gap-3 font-semibold whitespace-nowrap tabular-nums">
          <Icon name="calendar" className="size-5 text-accent" />
          {formatTrDate(row.reportDate)}
        </span>
      ),
    },
    {
      key: "summary",
      header: "Özet",
      wrap: true,
      cell: (row) => <span className="block max-w-prose whitespace-pre-line">{row.summary}</span>,
    },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
  ];
  if (canWrite) {
    columns.push({
      key: "action",
      header: "İşlem",
      kind: "actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <Button
            size="sm"
            icon="pencil"
            variant="secondary"
            onClick={() =>
              navigate(`${newPath}?santiye=${row.siteId}&tarih=${row.reportDate}`)
            }
          >
            Düzenle
          </Button>
          <RowConfirm
            question={`${formatTrDate(row.reportDate)} tarihli faaliyet raporu silinsin mi?`}
            confirmLabel="Sil"
            pending={pendingId === row.id}
            onConfirm={() => {
              void onDelete(row.id);
            }}
          />
        </div>
      ),
    });
  }

  const showFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const todayMissing = scope.siteId !== null && hasToday === false;

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="clipboard" title="Faaliyet" description="Şantiyelerin günlük faaliyet raporları.">
        {canWrite ? (
          <Button icon="plus" className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
            Rapor yaz
          </Button>
        ) : null}
      </PageHeader>
      {notice ? (
        <Toast
          tone="success"
          message={notice}
          onClose={() => navigate(location.pathname + location.search, { replace: true })}
        />
      ) : null}
      {actionNotice ? (
        <Toast tone="success" message={actionNotice} onClose={() => setActionNotice(null)} />
      ) : null}
      {actionError ? (
        <Toast tone="danger" message={actionError} onClose={() => setActionError(null)} />
      ) : null}
      {scope.sitesError ? (
        <Alert>{scope.sitesError}</Alert>
      ) : waiting ? (
        <Skeleton />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          icon="clipboard"
          title="Bağlı şantiye yok."
          description="Faaliyet raporu, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showFilter ? (
            <FilterBar>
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
            </FilterBar>
          ) : scope.siteName ? (
            <ScopeNote name={scope.siteName} />
          ) : null}
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
          ) : null}
          {loading ? (
            <Skeleton />
          ) : error ? (
            <Alert>{error}</Alert>
          ) : rows.length === 0 ? (
            <EmptyState
              icon="clipboard"
              title={
                scope.siteId ? "Bugün için faaliyet raporu yok." : "Henüz faaliyet raporu yok."
              }
              description={
                canWrite ? "Tarih ve özet yazın." : "Rapor yazıldığında burada görünür."
              }
              action={
                canWrite ? (
                <Button icon="plus" onClick={() => navigate(newPath)}>
                  Rapor yaz
                </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              {todayMissing ? <Alert tone="warning">Bugün için faaliyet raporu yok.</Alert> : null}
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
