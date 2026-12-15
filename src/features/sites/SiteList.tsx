import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { readPage } from "../../lib/pagination.ts";
import type { SiteRow, SiteStatus } from "../../types/database.ts";
import { SITE_STATUS_LABEL, formatSiteDate, listSites } from "./api.ts";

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
  const ready = load?.page === page;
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
        setLoad({ page, rows: result.rows, hasMore: result.hasMore, error: null });
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setLoad({
          page,
          rows: [],
          hasMore: false,
          error: caught instanceof Error ? caught.message : "Şantiyeler alınamadı.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const columns = useMemo<readonly DataTableColumn<SiteRow>[]>(() => {
    const base: DataTableColumn<SiteRow>[] = [
      { key: "name", header: "Ad", cell: (row) => row.name },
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
          <Button
            variant="secondary"
            onClick={() => navigate(`/admin/santiyeler/${row.id}`)}
          >
            Düzenle
          </Button>
        ),
      },
    ];
  }, [canManage, navigate]);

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-heading font-semibold">Şantiyeler</h1>
        {canManage ? (
          <Button
            className="w-full sm:w-auto"
            onClick={() => navigate("/admin/santiyeler/yeni")}
          >
            Yeni şantiye
          </Button>
        ) : null}
      </div>
      {notice ? (
        <Toast
          tone="success"
          message={notice}
          onClose={() => navigate(location.pathname, { replace: true })}
        />
      ) : null}
      {loading ? (
        <Spinner />
      ) : error ? (
        <p role="alert" className="text-body text-danger">
          {error}
        </p>
      ) : rows.length === 0 ? (
        <EmptyState
          title="Henüz şantiye yok."
          description={
            canManage
              ? "Yeni şantiye ekleyin."
              : "Size bağlı şantiye burada görünür."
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
