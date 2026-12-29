import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { FilterBar, ScopeNote } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { deleteMaterial, formatAmount, listMaterials } from "./api.ts";
import type { MaterialListRow } from "./api.ts";

type MaterialListProps = {
  siteScope: SiteScopeMode;
  newPath: string;
  editBase: string;
};

type MaterialLoad = {
  key: string;
  rows: MaterialListRow[];
  hasMore: boolean;
  error: string | null;
};

export function MaterialList({ siteScope, newPath, editBase }: MaterialListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<MaterialLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const listActive = scope.siteId !== undefined && !(siteScope === "member" && scope.siteId === null);
  const queryKey = listActive ? `${scope.siteId ?? ""}|${scope.page}|${reload}` : "";
  const matched = load !== null && load.key === queryKey ? load : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const error = matched?.error ?? null;

  useEffect(() => {
    if (!listActive) {
      return;
    }
    const siteId = scope.siteId ?? null;
    const page = scope.page;
    const key = queryKey;
    let cancelled = false;
    void listMaterials({ siteId: siteId === undefined ? null : siteId, page })
      .then((result) => {
        if (!cancelled) {
          setLoad({ key, rows: result.rows, hasMore: result.hasMore, error: null });
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setLoad({
            key,
            rows: [],
            hasMore: false,
            error: caught instanceof Error ? caught.message : "Malzemeler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [listActive, queryKey, scope.page, scope.siteId]);

  async function onDelete(id: string) {
    setPendingId(id);
    setActionError(null);
    try {
      await deleteMaterial(id);
      setActionNotice("Malzeme kartı silindi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Malzeme silinemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: readonly DataTableColumn<MaterialListRow>[] = [
    {
      key: "name",
      header: "Malzeme",
      kind: "primary",
      cell: (row) => <span className="font-semibold">{row.name}</span>,
    },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    {
      key: "amount",
      header: "Miktar",
      cell: (row) => (
        <span className="font-semibold whitespace-nowrap tabular-nums">{formatAmount(row.quantity, row.unit)}</span>
      ),
    },
    {
      key: "stock",
      header: "Stok",
      cell: (row) => (
        <Badge tone={row.quantity > 0 ? "success" : "danger"}>
          {row.quantity > 0 ? "Stokta" : "Tükendi"}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "İşlem",
      kind: "actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <Button size="sm" icon="pencil" variant="secondary" onClick={() => navigate(`${editBase}/${row.id}`)}>
            Düzenle
          </Button>
          <RowConfirm
            question={`“${row.name}” kartı silinsin mi? Stok geçmişi varsa silinmez.`}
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

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="package" title="Malzeme" description="Malzeme kartları ve güncel miktarlar.">
        <Button icon="plus" className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
          Yeni malzeme
        </Button>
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
          icon="package"
          title="Bağlı şantiye yok."
          description="Malzeme kartı, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <FilterBar>
              <ChoiceField
                id="malzeme-santiye"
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
              icon="package"
              title="Malzeme kartı yok."
              description="Yeni malzeme kartı ekleyin."
              action={
                <Button icon="plus" onClick={() => navigate(newPath)}>
                  Yeni malzeme
                </Button>
              }
            />
          ) : (
            <>
              <DataTable
                caption="Malzeme listesi"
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
