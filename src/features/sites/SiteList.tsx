import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { WelcomeHero } from "../../components/layout/WelcomeHero.tsx";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import type { IconName } from "../../components/ui/Icon.tsx";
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
      {
        key: "name",
        header: "Şantiye",
        wrap: true,
        kind: "primary",
        cell: (row) => (
          <>
            <span className="block font-semibold">{row.name}</span>
            {row.description ? (
              <span className="mt-0.5 line-clamp-2 block max-w-prose text-helper text-muted">
                {row.description}
              </span>
            ) : null}
          </>
        ),
      },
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
        kind: "actions",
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
      {canManage ? (
        <PageHeader
          icon="building"
          title="Şantiyeler"
          description="Şantiyelerin konumu, durumu ve başlangıç tarihi."
        >
          <Button
            icon="plus"
            className="w-full sm:w-auto"
            onClick={() => navigate("/admin/santiyeler/yeni")}
          >
            Yeni şantiye
          </Button>
        </PageHeader>
      ) : (
        <WelcomeHero description="Bağlı olduğunuz şantiyeler aşağıda. Kısayollar o şantiyenin kayıtlarını açar.">
          <Button variant="brand" icon="plus" onClick={() => navigate("/sef/gorevler/yeni")}>
            Yeni görev
          </Button>
          <Button
            variant="brandOutline"
            icon="clipboard"
            onClick={() => navigate("/sef/faaliyet/yeni")}
          >
            Rapor yaz
          </Button>
          <Button
            variant="brandOutline"
            icon="megaphone"
            onClick={() => navigate("/sef/duyurular/yeni")}
          >
            Duyuru yaz
          </Button>
        </WelcomeHero>
      )}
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
          icon="building"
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
          {canManage ? (
            <DataTable
              caption="Şantiye listesi"
              columns={columns}
              rows={rows}
              getRowKey={(row) => row.id}
            />
          ) : (
            <section className="flex flex-col gap-4">
              <h2 className="type-display text-heading text-navy">Şantiyelerim</h2>
              <ul className="grid gap-section lg:grid-cols-2">
                {rows.map((row) => (
                  <SiteCard key={row.id} site={row} />
                ))}
              </ul>
            </section>
          )}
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

const SHORTCUTS: readonly { label: string; path: string; icon: IconName }[] = [
  { label: "Görevler", path: "gorevler", icon: "tasks" },
  { label: "Faaliyet", path: "faaliyet", icon: "clipboard" },
  { label: "Talepler", path: "talepler", icon: "inbox" },
  { label: "Stok", path: "stok", icon: "layers" },
];

function SiteCard({ site }: { site: SiteRow }) {
  return (
    <li className="flex flex-col rounded-card border border-line bg-surface shadow-card">
      <div className="flex flex-1 flex-col gap-3 p-card sm:p-section">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="type-display min-w-0 text-[1.25rem] leading-7 text-navy">{site.name}</h3>
          <Badge tone={STATUS_TONE[site.status]}>{SITE_STATUS_LABEL[site.status]}</Badge>
        </div>
        {site.description ? (
          <p className="line-clamp-3 text-body text-muted">{site.description}</p>
        ) : null}
        <dl className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-2 text-helper">
          <div className="flex items-center gap-2">
            <Icon name="pin" className="size-4 text-accent" />
            <dt className="sr-only">Konum</dt>
            <dd>{site.location === "" ? "Konum yazılmadı" : site.location}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Icon name="calendar" className="size-4 text-accent" />
            <dt className="text-muted">Başlangıç</dt>
            <dd className="tabular-nums">{formatSiteDate(site.start_date)}</dd>
          </div>
        </dl>
      </div>
      <nav
        aria-label={`${site.name} kısayolları`}
        className="grid grid-cols-2 gap-px overflow-hidden rounded-b-card border-t border-line bg-line sm:grid-cols-4"
      >
        {SHORTCUTS.map((shortcut) => (
          <Link
            key={shortcut.path}
            to={`/sef/${shortcut.path}?santiye=${site.id}`}
            className="flex min-h-12 items-center justify-center gap-2 bg-subtle text-helper font-semibold text-navy transition-colors hover:bg-accent-soft hover:text-accent focus-visible:-outline-offset-2"
          >
            <Icon name={shortcut.icon} className="size-4" />
            {shortcut.label}
          </Link>
        ))}
      </nav>
    </li>
  );
}
