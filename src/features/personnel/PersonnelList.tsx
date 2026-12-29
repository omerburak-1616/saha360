import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { FilterBar } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { ROLE_LABEL, listPersonnel } from "./api.ts";
import type { PersonnelRow } from "./api.ts";

type PersonnelListProps = {
  canManage: boolean;
  siteScope: SiteScopeMode;
};

type PersonnelLoad = {
  siteId: string | null;
  page: number;
  rows: PersonnelRow[];
  hasMore: boolean;
  error: string | null;
};

export function PersonnelList({ canManage, siteScope }: PersonnelListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<PersonnelLoad | null>(null);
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
    void listPersonnel({
      siteId,
      siteName: scope.siteName,
      page,
    })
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
          error: caught instanceof Error ? caught.message : "Personel listesi alınamadı.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [scope.page, scope.siteId, scope.siteName, siteScope]);

  const columns = useMemo<readonly DataTableColumn<PersonnelRow>[]>(() => {
    const base: DataTableColumn<PersonnelRow>[] = [
      { key: "name", header: "Ad", cell: (row) => <span className="font-semibold">{row.fullName}</span> },
      { key: "role", header: "Rol", cell: (row) => ROLE_LABEL[row.role] },
      {
        key: "active",
        header: "Aktiflik",
        cell: (row) => (
          <Badge tone={row.isActive ? "success" : "danger"}>
            {row.isActive ? "Aktif" : "Pasif"}
          </Badge>
        ),
      },
      { key: "sites", header: "Bağlı şantiye", cell: (row) => row.sitesLabel },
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
            size="sm"
            icon="pencil"
            variant="secondary"
            onClick={() => navigate(`/admin/personel/${row.id}`)}
          >
            Düzenle
          </Button>
        ),
      },
    ];
  }, [canManage, navigate]);

  const showFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);

  return (
    <div className="flex flex-col gap-section">
      <PageHeader title="Personel" description="Hesaplar, roller ve bağlı şantiyeler.">
        {canManage ? (
          <Button icon="plus" className="w-full sm:w-auto" onClick={() => navigate("/admin/personel/yeni")}>
            Hesap bağla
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
      {scope.sitesError ? (
        <Alert>{scope.sitesError}</Alert>
      ) : waiting ? (
        <Skeleton />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          title="Bağlı şantiye yok."
          description="Personel, admin şantiyeye bağlayınca burada görünür."
        />
      ) : (
        <>
          {showFilter ? (
            <FilterBar>
              <ChoiceField
                id="personel-santiye"
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => scope.setSite(event.target.value)}
              >
                {siteScope === "admin" ? <option value="">Tüm personel</option> : null}
                {scope.sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </ChoiceField>
            </FilterBar>
          ) : scope.siteName ? (
            <p className="text-body text-muted">
              Şantiye: <span className="font-semibold text-ink">{scope.siteName}</span>
            </p>
          ) : null}
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          {loading ? (
            <Skeleton />
          ) : error ? (
            <Alert>{error}</Alert>
          ) : rows.length === 0 ? (
            <EmptyState
              title="Henüz personel yok."
              description={
                canManage
                  ? "Panelde açılmış hesabın kimliğini bağlayın."
                  : "Bu şantiyeye bağlı personel burada görünür."
              }
              action={
                canManage ? (
                <Button icon="plus" onClick={() => navigate("/admin/personel/yeni")}>
                  Hesap bağla
                </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <DataTable
                caption="Personel listesi"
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
