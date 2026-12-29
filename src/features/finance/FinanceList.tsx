import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { StatCard } from "../../components/ui/StatCard.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { FilterBar } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate, formatTrMoney } from "../../lib/format.ts";
import { isIsoDate } from "../../lib/input.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import {
  FINANCE_KIND_LABEL,
  deleteFinanceEntry,
  listFinanceEntries,
  sumFinanceEntries,
} from "./api.ts";
import type { FinanceListRow } from "./api.ts";

type FinanceLoad = {
  key: string;
  rows: FinanceListRow[];
  hasMore: boolean;
  income: number;
  expense: number;
  truncated: boolean;
  error: string | null;
};

function dateError(from: string, to: string): string | null {
  if (from !== "" && !isIsoDate(from)) {
    return "Başlangıç tarihi geçerli değil.";
  }
  if (to !== "" && !isIsoDate(to)) {
    return "Bitiş tarihi geçerli değil.";
  }
  if (from !== "" && to !== "" && from > to) {
    return "Başlangıç, bitişten sonra olamaz.";
  }
  return null;
}

export function FinanceList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const scope = useSiteScope("admin");
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const from = params.get("baslangic") ?? "";
  const to = params.get("bitis") ?? "";
  const rangeError = dateError(from, to);
  const [load, setLoad] = useState<FinanceLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const listActive = scope.siteId !== undefined && rangeError === null;
  const queryKey = listActive ? `${scope.siteId ?? ""}|${from}|${to}|${scope.page}|${reload}` : "";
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
    const filter = {
      siteId: siteId === undefined ? null : siteId,
      from: from === "" ? null : from,
      to: to === "" ? null : to,
    };
    let cancelled = false;
    void Promise.all([listFinanceEntries({ ...filter, page }), sumFinanceEntries(filter)])
      .then(([pageResult, totals]) => {
        if (!cancelled) {
          setLoad({
            key,
            rows: pageResult.rows,
            hasMore: pageResult.hasMore,
            income: totals.income,
            expense: totals.expense,
            truncated: totals.truncated,
            error: null,
          });
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setLoad({
            key,
            rows: [],
            hasMore: false,
            income: 0,
            expense: 0,
            truncated: false,
            error: caught instanceof Error ? caught.message : "Gelir ve gider alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [from, listActive, queryKey, scope.page, scope.siteId, to]);

  async function onDelete(id: string) {
    setPendingId(id);
    setActionError(null);
    try {
      await deleteFinanceEntry(id);
      setActionNotice("Kayıt silindi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Kayıt silinemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: readonly DataTableColumn<FinanceListRow>[] = [
    {
      key: "category",
      header: "Kategori",
      wrap: true,
      kind: "primary",
      cell: (row) => (
        <>
          <span className="block font-semibold">{row.category}</span>
          {row.note ? <span className="mt-0.5 block text-helper text-muted">{row.note}</span> : null}
        </>
      ),
    },
    {
      key: "date",
      header: "Tarih",
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatTrDate(row.entryDate)}</span>,
    },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    {
      key: "kind",
      header: "Tür",
      cell: (row) => (
        <Badge
          tone={row.kind === "gelir" ? "accent" : "neutral"}
          icon={row.kind === "gelir" ? "arrowDown" : "arrowUp"}
        >
          {FINANCE_KIND_LABEL[row.kind]}
        </Badge>
      ),
    },
    {
      key: "amount",
      header: "Tutar",
      align: "right",
      cell: (row) => (
        <span className="font-semibold whitespace-nowrap tabular-nums">{formatTrMoney(row.amount)}</span>
      ),
    },
    {
      key: "action",
      header: "İşlem",
      kind: "actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <Button size="sm" icon="pencil" variant="secondary" onClick={() => navigate(`/admin/finans/${row.id}`)}>
            Düzenle
          </Button>
          <RowConfirm
            question={`${FINANCE_KIND_LABEL[row.kind]} kaydı silinsin mi?`}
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

  function setRange(nextFrom: string, nextTo: string) {
    const next = new URLSearchParams(params);
    if (nextFrom === "") {
      next.delete("baslangic");
    } else {
      next.set("baslangic", nextFrom);
    }
    if (nextTo === "") {
      next.delete("bitis");
    } else {
      next.set("bitis", nextTo);
    }
    next.delete("sayfa");
    setParams(next, { replace: true });
  }

  const waiting = scope.sitesLoading;

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="wallet" title="Gelir-Gider" description="Şantiyelerin gelir ve gider kayıtları.">
        <Button icon="plus" className="w-full sm:w-auto" onClick={() => navigate("/admin/finans/yeni")}>
          Yeni kayıt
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
      ) : scope.sites.length === 0 ? (
        <EmptyState
          icon="wallet"
          title="Henüz şantiye yok."
          description="Gelir veya gider için önce şantiye ekleyin."
        />
      ) : (
        <>
          <FilterBar>
            {scope.sites.length > 0 ? (
              <ChoiceField
                id="finans-santiye"
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => scope.setSite(event.target.value)}
              >
                <option value="">Tüm şantiyeler</option>
                {scope.sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </ChoiceField>
            ) : null}
            <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
              <TextField
                id="finans-baslangic"
                label="Başlangıç"
                type="date"
                value={from}
                error={rangeError ?? undefined}
                onChange={(event) => setRange(event.target.value, to)}
              />
              <TextField
                id="finans-bitis"
                label="Bitiş"
                type="date"
                value={to}
                onChange={(event) => setRange(from, event.target.value)}
              />
            </div>
          </FilterBar>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
          ) : null}
          {rangeError ? null : loading ? (
            <Skeleton />
          ) : error ? (
            <Alert>{error}</Alert>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                  label="Gelir toplamı"
                  icon="arrowDown"
                  value={formatTrMoney(matched?.income ?? 0)}
                />
                <StatCard
                  label="Gider toplamı"
                  icon="arrowUp"
                  tone="navy"
                  value={formatTrMoney(matched?.expense ?? 0)}
                />
                <StatCard
                  label="Net"
                  icon="wallet"
                  tone={(matched?.income ?? 0) >= (matched?.expense ?? 0) ? "success" : "warning"}
                  value={formatTrMoney((matched?.income ?? 0) - (matched?.expense ?? 0))}
                />
              </div>
              {matched?.truncated ? (
                <p className="text-helper text-muted">Toplam ilk 1000 kaydı kapsar.</p>
              ) : null}
              {rows.length === 0 ? (
                <EmptyState
                  icon="wallet"
                  title="Bu aralıkta kayıt yok."
                  description="Tür, tutar, kategori, tarih ve şantiye ile yeni kayıt ekleyin."
                  action={
                <Button icon="plus" onClick={() => navigate("/admin/finans/yeni")}>
                  Yeni kayıt
                </Button>
                  }
                />
              ) : (
                <>
                  <DataTable
                    caption="Gelir ve gider listesi"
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
        </>
      )}
    </div>
  );
}
