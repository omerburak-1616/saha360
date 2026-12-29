import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { FilterBar, ScopeNote } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { StatusSummary } from "../../components/ui/StatusSummary.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import {
  REQUEST_STATUS_LABEL,
  REQUEST_STATUS_TONE,
  approveRequest,
  formatAmount,
  listRequests,
  rejectRequest,
} from "./api.ts";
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
  if (row.status !== "beklemede") {
    return <span className="text-helper text-muted">Karar verildi</span>;
  }
  const summary = `“${row.name}” (${formatAmount(row.quantity, row.unit)})`;
  return (
    <div className="flex flex-wrap gap-2 sm:flex-nowrap">
      <RowConfirm
        tone="primary"
        icon="check"
        question={`${summary} talebi onaylansın mı? Onay, stoktan çıkış yazar.`}
        confirmLabel="Onayla"
        pending={pending}
        onConfirm={() => onApprove(row.id)}
      />
      <RowConfirm
        icon="close"
        question={`${summary} talebi reddedilsin mi?`}
        confirmLabel="Reddet"
        pending={pending}
        onConfirm={() => onReject(row.id)}
      />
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

  const columns: DataTableColumn<RequestListRow>[] = [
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
        <span className="font-semibold whitespace-nowrap tabular-nums">
          {formatAmount(row.quantity, row.unit)}
        </span>
      ),
    },
    { key: "note", header: "Açıklama", wrap: true, cell: (row) => row.note || "—" },
    { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.createdAt) },
    {
      key: "status",
      header: "Durum",
      cell: (row) => (
        <Badge tone={REQUEST_STATUS_TONE[row.status]}>{REQUEST_STATUS_LABEL[row.status]}</Badge>
      ),
    },
  ];
  if (canReview) {
    columns.push({
      key: "action",
      header: "İşlem",
      kind: "actions",
      cell: (row) => (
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
      ),
    });
  }

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const title = canReview ? "Talepler" : "Taleplerim";

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="inbox" title={title} description="Malzeme talepleri ve onay durumları.">
        {newPath ? (
          <Button icon="plus" className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
            Yeni talep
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
          icon="package"
          title="Bağlı şantiye yok."
          description="Talep, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <FilterBar>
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
              title={scope.siteId ? "Bu şantiyede talep yok." : "Henüz talep yok."}
              description={
                newPath ? "Yeni talep oluşturun." : "Çalışan talep açınca burada görünür."
              }
              action={
                newPath ? (
                <Button icon="plus" onClick={() => navigate(newPath)}>
                  Yeni talep
                </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <StatusSummary
                title="Talep dağılımı"
                segments={(["beklemede", "onaylandi", "reddedildi"] as const).map((key) => ({
                  label: REQUEST_STATUS_LABEL[key],
                  tone: REQUEST_STATUS_TONE[key],
                  count: rows.filter((row) => row.status === key).length,
                }))}
              />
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
