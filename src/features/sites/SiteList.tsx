import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { readPage } from "../../lib/pagination.ts";
import type { SiteRow, SiteStatus } from "../../types/database.ts";
import { SITE_STATUS_LABEL, deleteSite, formatSiteDate, listSites } from "./api.ts";

const STATUS_TONE: Record<SiteStatus, "neutral" | "accent" | "success"> = {
  planli: "neutral",
  devam: "accent",
  tamamlandi: "success",
};

type SiteListProps = {
  canManage: boolean;
};

type SiteLoad = {
  page: number;
  reload: number;
  rows: SiteRow[];
  hasMore: boolean;
  error: string | null;
};

export function SiteList({ canManage }: SiteListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const page = readPage(params);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<SiteLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const ready = load?.page === page && load.reload === reload;
  const loading = !ready;
  const rows = ready ? load.rows : [];
  const hasMore = ready ? load.hasMore : false;
  const error = ready ? load.error : null;

  useEffect(() => {
    let cancelled = false;
    void listSites(page)
      .then((result) => {
        if (cancelled) {
          return;
        }
        setLoad({ page, reload, rows: result.rows, hasMore: result.hasMore, error: null });
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setLoad({
          page,
          reload,
          rows: [],
          hasMore: false,
          error: caught instanceof Error ? caught.message : "Şantiyeler alınamadı.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [page, reload]);

  async function onDelete(id: string) {
    setPendingId(id);
    setActionError(null);
    try {
      await deleteSite(id);
      setActionNotice("Şantiye silindi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Şantiye silinemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns = useMemo<readonly DataTableColumn<SiteRow>[]>(() => {
    const base: DataTableColumn<SiteRow>[] = [
      { key: "name", header: "Ad", cell: (row) => <span className="font-semibold">{row.name}</span> },
      {
        key: "location",
        header: "Konum",
        cell: (row) => (row.location === "" ? "—" : row.location),
      },
      {
        key: "status",
        header: "Durum",
        cell: (row) => (
          <Badge tone={STATUS_TONE[row.status]}>{SITE_STATUS_LABEL[row.status]}</Badge>
        ),
      },
      {
        key: "start",
        header: "Başlangıç",
        cell: (row) => formatSiteDate(row.start_date),
      },
    ];
    if (!canManage) {
      return base;
    }
    return [
      ...base,
      {
        key: "action",
        header: "İşlem",
        cell: (row) => (
          <div className="flex flex-wrap gap-2 sm:flex-nowrap">
            <Button
              size="sm"
              icon="pencil"
              variant="secondary"
              onClick={() => navigate(`/admin/santiyeler/${row.id}`)}
            >
              Düzenle
            </Button>
            <RowConfirm
              question={`“${row.name}” şantiyesi silinsin mi? İlişkili kayıt varsa silinmez.`}
              confirmLabel="Sil"
              pending={pendingId === row.id}
              onConfirm={() => {
                void onDelete(row.id);
              }}
            />
          </div>
        ),
      },
    ];
  }, [canManage, navigate, pendingId]);

  function setPage(nextPage: number) {
    const next = new URLSearchParams(params);
    if (nextPage <= 0) {
      next.delete("sayfa");
    } else {
      next.set("sayfa", String(nextPage + 1));
    }
    setParams(next, { replace: true });
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader title="Şantiyeler" description="Şantiyelerin konumu, durumu ve başlangıç tarihi.">
        {canManage ? (
          <Button
            className="w-full sm:w-auto"
            onClick={() => navigate("/admin/santiyeler/yeni")}
          >
            Yeni şantiye
          </Button>
        ) : null}
      </PageHeader>
      {notice ? (
        <Toast
          tone="success"
          message={notice}
          onClose={() => navigate(location.pathname, { replace: true })}
        />
      ) : null}
      {actionNotice ? (
        <Toast tone="success" message={actionNotice} onClose={() => setActionNotice(null)} />
      ) : null}
      {actionError ? (
        <Toast tone="danger" message={actionError} onClose={() => setActionError(null)} />
      ) : null}
      {loading ? (
        <Skeleton />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : rows.length === 0 ? (
        <EmptyState
          title="Henüz şantiye yok."
          description={
            canManage
              ? "Yeni şantiye ekleyin."
              : "Size bağlı şantiye burada görünür."
          }
          action={
            canManage ? (
                <Button icon="plus" onClick={() => navigate("/admin/santiyeler/yeni")}>
                  Yeni şantiye
                </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <DataTable
            caption="Şantiye listesi"
            columns={columns}
            rows={rows}
            getRowKey={(row) => row.id}
          />
          {page > 0 || hasMore ? (
            <ListPager
              page={page}
              hasMore={hasMore}
              onPrevious={() => setPage(page - 1)}
              onNext={() => setPage(page + 1)}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
