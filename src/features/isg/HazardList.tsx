import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge } from "../../components/ui/Badge.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { formatTrDate } from "../../lib/format.ts";
import type { IsgWatchStatus } from "../../types/database.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import {
  LEVEL_LABEL,
  WATCH_STATUS_LABEL,
  canManageIsg,
  isgPath,
  listHazards,
  updateHazardStatus,
} from "./api.ts";
import type { HazardListRow } from "./api.ts";
import { IsgListShell } from "./chrome.tsx";
import { useIsgFilter } from "./useIsgFilter.ts";

type HazardListProps = {
  siteScope: SiteScopeMode;
};

const STATUS_OPTIONS = [
  { value: "acik", label: WATCH_STATUS_LABEL.acik },
  { value: "inceleniyor", label: WATCH_STATUS_LABEL.inceleniyor },
  { value: "kapatildi", label: WATCH_STATUS_LABEL.kapatildi },
] as const;

const STATUS_TONE = {
  acik: "warning",
  inceleniyor: "accent",
  kapatildi: "success",
} as const;

const LEVEL_TONE = {
  dusuk: "success",
  orta: "warning",
  yuksek: "danger",
} as const;

type HazardLoad = {
  key: string;
  rows: HazardListRow[];
  hasMore: boolean;
  error: string | null;
};

function isWatchStatus(value: string): value is IsgWatchStatus {
  return value === "acik" || value === "inceleniyor" || value === "kapatildi";
}

export function HazardList({ siteScope }: HazardListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useSession();
  const scope = useSiteScope(siteScope);
  const filter = useIsgFilter(STATUS_OPTIONS.map((option) => option.value));
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<HazardLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const listActive =
    scope.siteId !== undefined &&
    !(siteScope === "member" && scope.siteId === null) &&
    profile !== null;
  const queryKey = listActive
    ? `${scope.siteId ?? ""}|${filter.status}|${scope.page}|${reload}`
    : "";
  const matched = load !== null && load.key === queryKey ? load : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const error = matched?.error ?? null;
  const manage = profile ? canManageIsg(profile.role) : false;

  useEffect(() => {
    if (!listActive) {
      return;
    }
    const siteId = scope.siteId ?? null;
    const page = scope.page;
    const status = filter.status === "" ? null : (filter.status as IsgWatchStatus);
    const key = queryKey;
    let cancelled = false;
    void listHazards({ siteId, status, page })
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
            error: caught instanceof Error ? caught.message : "Tehlikeler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [filter.status, listActive, queryKey, scope.page, scope.siteId]);

  async function onStatus(row: HazardListRow, status: IsgWatchStatus) {
    setPendingId(row.id);
    setActionError(null);
    try {
      await updateHazardStatus(row.id, row.siteId, status);
      setActionNotice("Tehlike durumu güncellendi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Tehlike durumu güncellenemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: readonly DataTableColumn<HazardListRow>[] = [
    {
      key: "title",
      header: "Tehlike",
      wrap: true,
      kind: "primary",
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <span className="font-semibold">{row.title}</span>
          <span className="text-helper text-muted">{row.description}</span>
        </div>
      ),
    },
    { key: "place", header: "Yer", wrap: true, cell: (row) => row.place },
    {
      key: "level",
      header: "Düzey",
      cell: (row) => <Badge tone={LEVEL_TONE[row.level]}>{LEVEL_LABEL[row.level]}</Badge>,
    },
    { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.createdAt) },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    {
      key: "status",
      header: "Durum",
      cell: (row) =>
        manage ? (
          <ChoiceField
            hideLabel
            tone={STATUS_TONE[row.status]}
            id={`tehlike-durum-${row.id}`}
            label="Tehlike durumu"
            value={row.status}
            disabled={pendingId !== null}
            onChange={(event) => {
              if (isWatchStatus(event.target.value)) {
                void onStatus(row, event.target.value);
              }
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </ChoiceField>
        ) : (
          <Badge tone={STATUS_TONE[row.status]}>{WATCH_STATUS_LABEL[row.status]}</Badge>
        ),
    },
  ];

  const newPath = profile ? isgPath(profile.role).hazardNew : null;

  return (
    <IsgListShell
      title="Tehlike bildirimleri"
      description="Sahada görülen tehlikeler, yeri ve izleme durumu."
      segments={STATUS_OPTIONS.map((option) => ({
        label: option.label,
        tone: STATUS_TONE[option.value],
        count: rows.filter((row) => row.status === option.value).length,
      }))}
      role={profile?.role ?? "calisan"}
      siteScope={siteScope}
      scope={scope}
      statusId="tehlike-suzgec"
      status={filter.status}
      statusOptions={STATUS_OPTIONS}
      onStatus={filter.setStatus}
      newPath={newPath}
      newLabel="Yeni bildirim"
      onNew={() => {
        if (newPath) {
          navigate(newPath);
        }
      }}
      notice={notice}
      onNoticeClose={() => navigate(location.pathname + location.search, { replace: true })}
      actionNotice={actionNotice}
      onActionNoticeClose={() => setActionNotice(null)}
      actionError={actionError}
      onActionErrorClose={() => setActionError(null)}
      loading={loading}
      error={error}
      empty={rows.length === 0}
      emptyDescription="Tehlike bildirimi açınca burada görünür."
      page={scope.page}
      hasMore={hasMore}
      onPrevious={() => scope.setPage(scope.page - 1)}
      onNext={() => scope.setPage(scope.page + 1)}
    >
      <DataTable caption="Tehlike bildirimleri" columns={columns} rows={rows} getRowKey={(row) => row.id} />
    </IsgListShell>
  );
}
