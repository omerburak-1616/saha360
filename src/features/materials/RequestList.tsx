import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { REQUEST_STATUS_LABEL, approveRequest, formatAmount, listRequests, rejectRequest } from "./api.ts";
import type { RequestListRow } from "./api.ts";

type RequestListProps = {
  siteScope: SiteScopeMode;
  canReview: boolean;
  newPath: string | null;
};

type RequestLoad = {
  key: string;
  rows: RequestListRow[];
  hasMore: boolean;
  error: string | null;
};

const STATUS_TONE = {
  beklemede: "accent",
  onaylandi: "success",
  reddedildi: "danger",
} as const;

function RequestReview({
  row,
  pending,
  onApprove,
  onReject,
}: {
  row: RequestListRow;
  pending: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  if (row.status !== "beklemede") {
    return null;
  }
  if (confirming) {
    return (
      <div className="flex min-w-56 flex-col gap-2">
        <p className="text-helper">Bu talebi reddetmek istediğinize emin misiniz?</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="danger" disabled={pending} onClick={() => onReject(row.id)}>
            Reddet
          </Button>
          <Button variant="secondary" disabled={pending} onClick={() => setConfirming(false)}>
            Vazgeç
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button disabled={pending} onClick={() => onApprove(row.id)}>
        Onayla
      </Button>
      <Button variant="danger" disabled={pending} onClick={() => setConfirming(true)}>
        Reddet
      </Button>
    </div>
  );
}

export function RequestList({ siteScope, canReview, newPath }: RequestListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useSession();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<RequestLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const listActive =
    scope.siteId !== undefined &&
    !(siteScope === "member" && scope.siteId === null) &&
    profile !== null;
  const queryKey = listActive ? `${scope.siteId ?? ""}|${profile?.id ?? ""}|${scope.page}|${reload}` : "";
  const matched = load !== null && load.key === queryKey ? load : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const error = matched?.error ?? null;

  useEffect(() => {
    if (!listActive || !profile) {
      return;
    }
    const siteId = scope.siteId ?? null;
    const page = scope.page;
    const key = queryKey;
    let cancelled = false;
    void listRequests({
      siteId: siteId === undefined ? null : siteId,
      requestedBy: canReview ? null : profile.id,
      page,
    })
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
            error: caught instanceof Error ? caught.message : "Talepler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [canReview, listActive, profile, queryKey, scope.page, scope.siteId]);

  async function onApprove(id: string) {
    setPendingId(id);
    setActionError(null);
    try {
      await approveRequest(id);
      setActionNotice("Talep onaylandı.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Talep onaylanamadı.");
    } finally {
      setPendingId(null);
    }
  }

  async function onReject(id: string) {
    if (!profile) {
      return;
    }
    setPendingId(id);
    setActionError(null);
    try {
      await rejectRequest(id, profile.id);
      setActionNotice("Talep reddedildi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Talep reddedilemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: readonly DataTableColumn<RequestListRow>[] = [
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    { key: "name", header: "Ad", cell: (row) => row.name },
    {
      key: "amount",
      header: "Miktar",
      cell: (row) => (
        <span className="whitespace-nowrap">{formatAmount(row.quantity, row.unit)}</span>
      ),
    },
    { key: "note", header: "Açıklama", wrap: true, cell: (row) => row.note || "—" },
    { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.createdAt) },
    {
      key: "status",
      header: "Durum",
      cell: (row) => (
        <div className="flex min-w-40 flex-col gap-2">
          <Badge tone={STATUS_TONE[row.status]}>{REQUEST_STATUS_LABEL[row.status]}</Badge>
          {canReview ? (
            <RequestReview
              row={row}
              pending={pendingId === row.id}
              onApprove={(id) => {
                void onApprove(id);
              }}
              onReject={(id) => {
                void onReject(id);
              }}
            />
          ) : null}
        </div>
      ),
    },
  ];

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const title = canReview ? "Talepler" : "Taleplerim";

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-heading font-semibold">{title}</h1>
        {newPath ? (
          <Button className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
            Yeni talep
          </Button>
        ) : null}
      </div>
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
        <p role="alert" className="text-body text-danger">
          {actionError}
        </p>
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
          description="Talep, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <div className="max-w-xl">
              <ChoiceField
                id="talep-santiye"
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
            <EmptyState
              title="Bu şantiyede talep yok."
              description={
                newPath ? "Yeni talep oluşturun." : "Çalışan talep açınca burada görünür."
              }
            />
          ) : (
            <>
              <DataTable
                caption="Malzeme talepleri"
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
