import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Person } from "../../components/ui/Avatar.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { DueDate } from "../../components/ui/DueDate.tsx";
import type { IsgActionStatus } from "../../types/database.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import {
  ACTION_STATUS_LABEL,
  canManageIsg,
  isgPath,
  listActions,
  updateActionStatus,
} from "./api.ts";
import type { ActionListRow } from "./api.ts";
import { IsgListShell } from "./chrome.tsx";
import { useIsgFilter } from "./useIsgFilter.ts";

type ActionListProps = {
  siteScope: SiteScopeMode;
};

const STATUS_OPTIONS = [
  { value: "bekliyor", label: ACTION_STATUS_LABEL.bekliyor },
  { value: "devam", label: ACTION_STATUS_LABEL.devam },
  { value: "tamamlandi", label: ACTION_STATUS_LABEL.tamamlandi },
] as const;

const STATUS_TONE = {
  bekliyor: "warning",
  devam: "accent",
  tamamlandi: "success",
} as const;

type ActionLoad = {
  key: string;
  rows: ActionListRow[];
  hasMore: boolean;
  error: string | null;
};

function isActionStatus(value: string): value is IsgActionStatus {
  return value === "bekliyor" || value === "devam" || value === "tamamlandi";
}

export function ActionList({ siteScope }: ActionListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useSession();
  const scope = useSiteScope(siteScope);
  const filter = useIsgFilter(STATUS_OPTIONS.map((option) => option.value));
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<ActionLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const listActive =
    scope.siteId !== undefined &&
    !(siteScope === "member" && scope.siteId === null) &&
    profile !== null;
  const queryKey = listActive
    ? `${scope.siteId ?? ""}|${filter.status}|${scope.page}|${reload}|${profile?.role === "calisan" ? profile.id : ""}`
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
    const status = filter.status === "" ? null : (filter.status as IsgActionStatus);
    const key = queryKey;
    let cancelled = false;
    void listActions({
      siteId,
      status,
      page,
      assigneeId: profile?.role === "calisan" ? profile.id : null,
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
            error: caught instanceof Error ? caught.message : "Düzeltici işler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [filter.status, listActive, profile?.id, profile?.role, queryKey, scope.page, scope.siteId]);

  async function onStatus(row: ActionListRow, status: IsgActionStatus) {
    if (!profile) {
      return;
    }
    setPendingId(row.id);
    setActionError(null);
    try {
      await updateActionStatus(
        row.id,
        row.siteId,
        status,
        profile.role === "calisan" ? profile.id : null,
      );
      setActionNotice("İş durumu güncellendi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Düzeltici iş durumu güncellenemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: readonly DataTableColumn<ActionListRow>[] = [
    {
      key: "title",
      header: "İş",
      wrap: true,
      kind: "primary",
      cell: (row) => (
        <>
          <span className="block font-semibold">{row.title}</span>
          <span className="mt-0.5 block text-helper text-muted">{row.sourceLabel}</span>
        </>
      ),
    },
    { key: "assignee", header: "Atanan", cell: (row) => <Person name={row.assigneeName} /> },
    { key: "due", header: "Son tarih", cell: (row) => <DueDate value={row.dueDate} done={row.status === "tamamlandi"} /> },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    {
      key: "status",
      header: "Durum",
      cell: (row) => {
        const own = profile !== null && row.assigneeId === profile.id;
        if (!manage && !own) {
          return <Badge tone={STATUS_TONE[row.status]}>{ACTION_STATUS_LABEL[row.status]}</Badge>;
        }
        return (
          <ChoiceField
            hideLabel
            tone={STATUS_TONE[row.status]}
            id={`is-durum-${row.id}`}
            label="İş durumu"
            value={row.status}
            disabled={pendingId !== null}
            onChange={(event) => {
              if (isActionStatus(event.target.value)) {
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
        );
      },
    },
  ];

  const newPath = profile && manage ? isgPath(profile.role).actionNew : null;

  return (
    <IsgListShell
      title="Düzeltici iş"
      description="Tehlike ve olaylardan doğan işler, sorumlular ve son tarihler."
      segments={STATUS_OPTIONS.map((option) => ({
        label: option.label,
        tone: STATUS_TONE[option.value],
        count: rows.filter((row) => row.status === option.value).length,
      }))}
      role={profile?.role ?? "calisan"}
      siteScope={siteScope}
      scope={scope}
      statusId="is-suzgec"
      status={filter.status}
      statusOptions={STATUS_OPTIONS}
      onStatus={filter.setStatus}
      newPath={newPath}
      newLabel="Yeni iş"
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
      emptyDescription={
        newPath ? "Bir tehlike veya olay için düzeltici iş açın." : "Size atanan iş burada görünür."
      }
      page={scope.page}
      hasMore={hasMore}
      onPrevious={() => scope.setPage(scope.page - 1)}
      onNext={() => scope.setPage(scope.page + 1)}
    >
      <DataTable caption="Düzeltici işler" columns={columns} rows={rows} getRowKey={(row) => row.id} />
    </IsgListShell>
  );
}
