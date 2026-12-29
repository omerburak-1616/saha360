import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import type { IsgChecklistStatus } from "../../types/database.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import {
  CHECKLIST_STATUS_LABEL,
  canManageIsg,
  completeChecklistItem,
  deleteChecklist,
  isgPath,
  listChecklists,
  updateChecklistStatus,
} from "./api.ts";
import type { ChecklistListRow } from "./api.ts";
import { IsgListShell } from "./chrome.tsx";
import { useIsgFilter } from "./useIsgFilter.ts";

type ChecklistListProps = {
  siteScope: SiteScopeMode;
};

const STATUS_OPTIONS = [
  { value: "acik", label: CHECKLIST_STATUS_LABEL.acik },
  { value: "tamamlandi", label: CHECKLIST_STATUS_LABEL.tamamlandi },
] as const;

const STATUS_TONE = {
  acik: "warning",
  tamamlandi: "success",
} as const;

type ChecklistLoad = {
  key: string;
  rows: ChecklistListRow[];
  hasMore: boolean;
  error: string | null;
};

export function ChecklistList({ siteScope }: ChecklistListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useSession();
  const scope = useSiteScope(siteScope);
  const filter = useIsgFilter(STATUS_OPTIONS.map((option) => option.value));
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const [load, setLoad] = useState<ChecklistLoad | null>(null);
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
    const status = filter.status === "" ? null : (filter.status as IsgChecklistStatus);
    const key = queryKey;
    let cancelled = false;
    void listChecklists({ siteId, status, page })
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
            error: caught instanceof Error ? caught.message : "Kontrol listeleri alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [filter.status, listActive, queryKey, scope.page, scope.siteId]);

  async function onComplete(itemId: string, siteId: string) {
    if (!profile) {
      return;
    }
    setPendingId(itemId);
    setActionError(null);
    try {
      await completeChecklistItem(itemId, siteId, profile.id);
      setActionNotice("Madde tamamlandı.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Madde güncellenemedi.");
    } finally {
      setPendingId(null);
    }
  }

  async function onDelete(row: ChecklistListRow) {
    setPendingId(row.id);
    setActionError(null);
    try {
      await deleteChecklist(row.id, row.siteId);
      setActionNotice("Kontrol listesi silindi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Kontrol listesi silinemedi.");
    } finally {
      setPendingId(null);
    }
  }

  async function onStatus(row: ChecklistListRow, status: IsgChecklistStatus) {
    setPendingId(row.id);
    setActionError(null);
    try {
      await updateChecklistStatus(row.id, row.siteId, status);
      setActionNotice("Liste durumu güncellendi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Kontrol listesi güncellenemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: DataTableColumn<ChecklistListRow>[] = [
    { key: "title", header: "Başlık", wrap: true, kind: "primary", cell: (row) => <span className="font-semibold">{row.title}</span> },
    {
      key: "items",
      header: "Maddeler",
      wrap: true,
      cell: (row) =>
        row.items.length === 0 ? (
          "—"
        ) : (
          <ul className="flex flex-col gap-2 sm:min-w-72">
            <li aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-line">
              <span
                className="bar-grow block h-full rounded-full bg-fill-success"
                style={{
                  width: `${(row.items.filter((item) => item.isDone).length / row.items.length) * 100}%`,
                }}
              />
            </li>
            {row.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{item.label}</span>
                {item.isDone ? (
                  <Badge tone="success">Tamamlandı</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon="check"
                    disabled={pendingId !== null}
                    onClick={() => {
                      void onComplete(item.id, row.siteId);
                    }}
                  >
                    Tamamla
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ),
    },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    {
      key: "status",
      header: "Durum",
      cell: (row) =>
        manage ? (
          <ChoiceField
            hideLabel
            tone={STATUS_TONE[row.status]}
            id={`liste-durum-${row.id}`}
            label="Liste durumu"
            value={row.status}
            disabled={pendingId !== null}
            onChange={(event) => {
              const next = event.target.value;
              if (next === "acik" || next === "tamamlandi") {
                void onStatus(row, next);
              }
            }}
          >
            <option value="acik">{CHECKLIST_STATUS_LABEL.acik}</option>
            <option value="tamamlandi">{CHECKLIST_STATUS_LABEL.tamamlandi}</option>
          </ChoiceField>
        ) : (
          <Badge tone={STATUS_TONE[row.status]}>{CHECKLIST_STATUS_LABEL[row.status]}</Badge>
        ),
    },
  ];
  if (manage && profile) {
    const editBase = isgPath(profile.role).checklists;
    columns.push({
      key: "action",
      header: "İşlem",
      kind: "actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <Button size="sm" icon="pencil" variant="secondary" onClick={() => navigate(`${editBase}/${row.id}`)}>
            Düzenle
          </Button>
          <RowConfirm
            question={`“${row.title}” listesi silinsin mi? Tamamlanan madde varsa silinmez.`}
            confirmLabel="Sil"
            pending={pendingId === row.id}
            onConfirm={() => {
              void onDelete(row);
            }}
          />
        </div>
      ),
    });
  }

  const newPath = profile && manage ? isgPath(profile.role).checklistNew : null;

  return (
    <IsgListShell
      title="Kontrol listesi"
      description="Saha kontrol listeleri ve maddelerin durumu."
      segments={STATUS_OPTIONS.map((option) => ({
        label: option.label,
        tone: STATUS_TONE[option.value],
        count: rows.filter((row) => row.status === option.value).length,
      }))}
      role={profile?.role ?? "calisan"}
      siteScope={siteScope}
      scope={scope}
      statusId="kontrol-durum"
      status={filter.status}
      statusOptions={STATUS_OPTIONS}
      onStatus={filter.setStatus}
      newPath={newPath}
      newLabel="Yeni liste"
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
        newPath ? "Yeni kontrol listesi oluşturun." : "Şef liste açınca maddeler burada görünür."
      }
      page={scope.page}
      hasMore={hasMore}
      onPrevious={() => scope.setPage(scope.page - 1)}
      onNext={() => scope.setPage(scope.page + 1)}
    >
      <DataTable caption="Kontrol listeleri" columns={columns} rows={rows} getRowKey={(row) => row.id} />
    </IsgListShell>
  );
}
