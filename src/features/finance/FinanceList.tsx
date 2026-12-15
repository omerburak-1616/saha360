import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate, formatTrMoney } from "../../lib/format.ts";
import { isIsoDate } from "../../lib/input.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import { FINANCE_KIND_LABEL, listFinanceEntries, sumFinanceEntries } from "./api.ts";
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

const columns: readonly DataTableColumn<FinanceListRow>[] = [
  {
    key: "date",
    header: "Tarih",
    cell: (row) => <span className="whitespace-nowrap">{formatTrDate(row.entryDate)}</span>,
  },
  { key: "site", header: "Şantiye", cell: (row) => row.siteName },
  {
    key: "kind",
    header: "Tür",
    cell: (row) => (
      <Badge tone={row.kind === "gelir" ? "success" : "danger"}>
        {FINANCE_KIND_LABEL[row.kind]}
      </Badge>
    ),
  },
  { key: "category", header: "Kategori", cell: (row) => row.category },
  {
    key: "amount",
    header: "Tutar",
    cell: (row) => <span className="whitespace-nowrap">{formatTrMoney(row.amount)}</span>,
  },
  { key: "note", header: "Not", wrap: true, cell: (row) => row.note || "—" },
];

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
  const listActive = scope.siteId !== undefined && rangeError === null;
  const queryKey = listActive ? `${scope.siteId ?? ""}|${from}|${to}|${scope.page}` : "";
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-heading font-semibold">Gelir-Gider</h1>
        <Button className="w-full sm:w-auto" onClick={() => navigate("/admin/finans/yeni")}>
          Yeni kayıt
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
      ) : scope.sites.length === 0 ? (
        <EmptyState
          title="Henüz şantiye yok."
          description="Gelir veya gider için önce şantiye ekleyin."
        />
      ) : (
        <>
          <div className="grid max-w-xl gap-4">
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
            <div className="grid gap-4 sm:grid-cols-2">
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
          </div>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          {rangeError ? null : loading ? (
            <Spinner />
          ) : error ? (
            <p role="alert" className="text-body text-danger">
              {error}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <p className="text-body">
                  Gelir toplamı{" "}
                  <span className="font-semibold text-success">
                    {formatTrMoney(matched?.income ?? 0)}
                  </span>
                </p>
                <p className="text-body">
                  Gider toplamı{" "}
                  <span className="font-semibold text-danger">
                    {formatTrMoney(matched?.expense ?? 0)}
                  </span>
                </p>
              </div>
              {matched?.truncated ? (
                <p className="text-helper text-muted">Toplam ilk 1000 kaydı kapsar.</p>
              ) : null}
              {rows.length === 0 ? (
                <EmptyState
                  title="Bu aralıkta kayıt yok."
                  description="Tür, tutar, kategori, tarih ve şantiye ile yeni kayıt ekleyin."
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
