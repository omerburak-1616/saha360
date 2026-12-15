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
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { formatAmount, listMaterials } from "./api.ts";
import type { MaterialListRow } from "./api.ts";

type MaterialListProps = {
  siteScope: SiteScopeMode;
  newPath: string;
};

type MaterialLoad = {
  key: string;
  rows: MaterialListRow[];
  hasMore: boolean;
  error: string | null;
};

const columns: readonly DataTableColumn<MaterialListRow>[] = [
  { key: "site", header: "Şantiye", cell: (row) => row.siteName },
  { key: "name", header: "Ad", cell: (row) => row.name },
  {
    key: "amount",
    header: "Miktar",
    cell: (row) => (
      <span className="whitespace-nowrap">{formatAmount(row.quantity, row.unit)}</span>
    ),
  },
];

export function MaterialList({ siteScope, newPath }: MaterialListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<MaterialLoad | null>(null);
  const listActive = scope.siteId !== undefined && !(siteScope === "member" && scope.siteId === null);
  const queryKey = listActive ? `${scope.siteId ?? ""}|${scope.page}` : "";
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

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-heading font-semibold">Malzeme</h1>
        <Button className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
          Yeni malzeme
        </Button>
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
          description="Malzeme kartı, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <div className="max-w-xl">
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
            <EmptyState title="Malzeme kartı yok." description="Yeni malzeme kartı ekleyin." />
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
