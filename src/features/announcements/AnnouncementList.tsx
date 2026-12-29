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
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { deleteAnnouncement, listAnnouncements } from "./api.ts";
import type { AnnouncementListRow } from "./api.ts";

type AnnouncementListProps = {
  canWrite: boolean;
  siteScope: SiteScopeMode;
  newPath: string;
  editBase: string;
};

type AnnouncementLoad = {
  siteId: string | null;
  page: number;
  reload: number;
  rows: AnnouncementListRow[];
  hasMore: boolean;
  error: string | null;
};

export function AnnouncementList({
  canWrite,
  siteScope,
  newPath,
  editBase,
}: AnnouncementListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<AnnouncementLoad | null>(null);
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
        setLoad({
          siteId,
          page,
          reload,
          rows: result.rows,
          hasMore: result.hasMore,
          error: null,
        });
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setLoad({
          siteId,
          page,
          reload,
          rows: [],
          hasMore: false,
          error: caught instanceof Error ? caught.message : "Duyurular alınamadı.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [reload, scope.page, scope.siteId, siteScope]);

  async function onDelete(id: string) {
    setPendingId(id);
    setActionError(null);
    try {
      await deleteAnnouncement(id);
      setActionNotice("Duyuru silindi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Duyuru silinemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: DataTableColumn<AnnouncementListRow>[] = [
    {
      key: "title",
      header: "Duyuru",
      wrap: true,
      kind: "primary",
      cell: (row) => (
        <>
          <span className="block font-semibold">{row.title}</span>
          <span className="mt-1 block max-w-prose whitespace-pre-line text-muted">{row.body}</span>
        </>
      ),
    },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.createdAt) },
  ];
  if (canWrite) {
    columns.push({
      key: "action",
      header: "İşlem",
      kind: "actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <Button size="sm" icon="pencil" variant="secondary" onClick={() => navigate(`${editBase}/${row.id}`)}>
            Düzenle
          </Button>
          <RowConfirm
            question={`“${row.title}” duyurusu silinsin mi?`}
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

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="megaphone" title="Duyurular" description="Şantiyelere yazılan duyurular.">
        {canWrite ? (
          <Button icon="plus" className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
            Yeni duyuru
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
          icon="megaphone"
          title="Bağlı şantiye yok."
          description="Duyuru, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showFilter ? (
            <FilterBar>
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
              icon="megaphone"
              title="Henüz duyuru yok."
              description={
                canWrite ? "Yeni duyuru ekleyin." : "Duyuru yazıldığında burada görünür."
              }
              action={
                canWrite ? (
                <Button icon="plus" onClick={() => navigate(newPath)}>
                  Yeni duyuru
                </Button>
                ) : undefined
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
