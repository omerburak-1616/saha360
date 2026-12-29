import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { WelcomeHero } from "../../components/layout/WelcomeHero.tsx";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { FilterBar, ScopeNote } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Person } from "../../components/ui/Avatar.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { DueDate } from "../../components/ui/DueDate.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { StatusSummary } from "../../components/ui/StatusSummary.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { isUuid } from "../../lib/input.ts";
import type { TaskStatus } from "../../types/database.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import {
  TASK_STATUS_LABEL,
  isTaskStatus,
  listSiteAssignees,
  deleteTask,
  listTasks,
  updateTaskStatus,
} from "./api.ts";
import type { AssigneeChoice, TaskListRow } from "./api.ts";

type TaskListProps = {
  mode: "manage" | "own";
  siteScope: SiteScopeMode;
  newPath: string;
  editBase: string;
};

type TaskLoad = {
  key: string;
  rows: TaskListRow[];
  hasMore: boolean;
  error: string | null;
};

const STATUS_TONE = {
  bekliyor: "warning",
  devam: "accent",
  tamamlandi: "success",
} as const;

function readStatus(value: string | null): TaskStatus | null {
  if (value && isTaskStatus(value)) {
    return value;
  }
  return null;
}

export function TaskList({ mode, siteScope, newPath, editBase }: TaskListProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useSession();
  const [params, setParams] = useSearchParams();
  const scope = useSiteScope(siteScope);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;
  const status = readStatus(params.get("durum"));
  const assigneeParam = params.get("kisi");
  const [assigneeLoad, setAssigneeLoad] = useState<{
    siteId: string;
    rows: AssigneeChoice[];
    hasMore: boolean;
    error: string | null;
  } | null>(null);
  const [load, setLoad] = useState<TaskLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const assigneeId =
    mode === "own"
      ? (profile?.id ?? null)
      : scope.siteId && assigneeParam && isUuid(assigneeParam)
        ? assigneeParam
        : null;
  const listActive =
    scope.siteId !== undefined &&
    !(siteScope === "member" && scope.siteId === null) &&
    (mode === "manage" || profile !== null);
  const queryKey = listActive
    ? `${scope.siteId ?? ""}|${assigneeId ?? ""}|${status ?? ""}|${scope.page}|${reload}`
    : "";
  const matched = load !== null && load.key === queryKey ? load : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const error = matched?.error ?? null;

  useEffect(() => {
    if (mode !== "manage" || !scope.siteId) {
      return;
    }
    const siteId = scope.siteId;
    let cancelled = false;
    void listSiteAssignees(siteId)
      .then((result) => {
        if (!cancelled) {
          setAssigneeLoad({
            siteId,
            rows: result.rows,
            hasMore: result.hasMore,
            error: null,
          });
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setAssigneeLoad({
            siteId,
            rows: [],
            hasMore: false,
            error: caught instanceof Error ? caught.message : "Üyeler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mode, scope.siteId]);

  useEffect(() => {
    if (!listActive || !profile) {
      return;
    }
    const siteId = scope.siteId ?? null;
    const page = scope.page;
    const key = queryKey;
    let cancelled = false;
    void listTasks({
      siteId: siteId === undefined ? null : siteId,
      assigneeId: mode === "own" ? profile.id : assigneeId,
      status,
      page,
    })
      .then((result) => {
        if (cancelled) {
          return;
        }
        setLoad({ key, rows: result.rows, hasMore: result.hasMore, error: null });
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setLoad({
          key,
          rows: [],
          hasMore: false,
          error: caught instanceof Error ? caught.message : "Görevler alınamadı.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [assigneeId, listActive, mode, profile, queryKey, scope.page, scope.siteId, status]);

  function setFilter(key: "durum" | "kisi", value: string) {
    const next = new URLSearchParams(params);
    if (value === "") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    next.delete("sayfa");
    setParams(next, { replace: true });
  }

  async function onDelete(id: string) {
    setSavingId(id);
    setStatusError(null);
    try {
      await deleteTask(id);
      setStatusNotice("Görev silindi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setStatusError(caught instanceof Error ? caught.message : "Görev silinemedi.");
    } finally {
      setSavingId(null);
    }
  }

  async function onStatus(row: TaskListRow, nextStatus: string) {
    if (!profile || !isTaskStatus(nextStatus) || nextStatus === row.status) {
      return;
    }
    setSavingId(row.id);
    setStatusError(null);
    try {
      await updateTaskStatus(row.id, nextStatus, profile);
      setStatusNotice("Durum güncellendi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setStatusError(caught instanceof Error ? caught.message : "Durum güncellenemedi.");
    } finally {
      setSavingId(null);
    }
  }

  const columns: DataTableColumn<TaskListRow>[] = [
    {
      key: "title",
      header: "Görev",
      wrap: true,
      kind: "primary",
      cell: (row) => (
        <>
          <span className="block font-semibold">{row.title}</span>
          {row.description ? (
            <span className="mt-0.5 block text-helper text-muted">{row.description}</span>
          ) : null}
        </>
      ),
    },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    { key: "assignee", header: "Atanan", cell: (row) => <Person name={row.assigneeName} /> },
    {
      key: "due",
      header: "Son tarih",
      cell: (row) => <DueDate value={row.dueDate} done={row.status === "tamamlandi"} />,
    },
    {
      key: "status",
      header: "Durum",
      cell: (row) => (
        <ChoiceField
          hideLabel
          tone={STATUS_TONE[row.status]}
          id={`task-status-${row.id}`}
            label="Yeni durum"
            value={row.status}
            disabled={savingId === row.id}
            onChange={(event) => {
              void onStatus(row, event.target.value);
            }}
          >
            <option value="bekliyor">Bekliyor</option>
            <option value="devam">Devam ediyor</option>
            <option value="tamamlandi">Tamamlandı</option>
          </ChoiceField>
      ),
    },
  ];
  if (mode === "manage") {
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
            question={`“${row.title}” görevi silinsin mi?`}
            confirmLabel="Sil"
            pending={savingId === row.id}
            onConfirm={() => {
              void onDelete(row.id);
            }}
          />
        </div>
      ),
    });
  }

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const people = assigneeLoad?.siteId === scope.siteId ? assigneeLoad : null;
  const assignees = people?.rows ?? [];
  const hasMoreAssignees = people?.hasMore ?? false;
  const assigneesLoading = Boolean(scope.siteId) && people === null;
  const assigneesError = people?.error ?? null;
  const showPeople = mode === "manage" && Boolean(scope.siteId);

  return (
    <div className="flex flex-col gap-section">
      {mode === "own" ? (
        <WelcomeHero description="Size atanan görevler aşağıda. İş ilerledikçe durumunu buradan güncelleyin.">
          <Button variant="brand" icon="package" onClick={() => navigate("/calisan/talepler/yeni")}>
            Malzeme iste
          </Button>
          <Button
            variant="brandOutline"
            icon="alert"
            onClick={() => navigate("/calisan/isg/tehlike/yeni")}
          >
            Tehlike bildir
          </Button>
        </WelcomeHero>
      ) : (
        <PageHeader icon="tasks" title="Görevler" description="Görevler, sorumlular ve son tarihler.">
          <Button icon="plus" className="w-full sm:w-auto" onClick={() => navigate(newPath)}>
            Yeni görev
          </Button>
        </PageHeader>
      )}
      {notice ? (
        <Toast
          tone="success"
          message={notice}
          onClose={() => navigate(location.pathname + location.search, { replace: true })}
        />
      ) : null}
      {statusNotice ? (
        <Toast tone="success" message={statusNotice} onClose={() => setStatusNotice(null)} />
      ) : null}
      {statusError ? (
        <Toast tone="danger" message={statusError} onClose={() => setStatusError(null)} />
      ) : null}
      {scope.sitesError ? (
        <Alert>{scope.sitesError}</Alert>
      ) : waiting ? (
        <Skeleton />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          icon="tasks"
          title="Bağlı şantiye yok."
          description="Görev, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          <FilterBar>
            {showSiteFilter ? (
              <ChoiceField
                id="gorev-santiye"
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => {
                  const next = new URLSearchParams(params);
                  if (event.target.value === "") {
                    next.delete("santiye");
                  } else {
                    next.set("santiye", event.target.value);
                  }
                  next.delete("kisi");
                  next.delete("sayfa");
                  setParams(next, { replace: true });
                }}
              >
                {siteScope === "admin" ? <option value="">Tüm görevler</option> : null}
                {scope.sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </ChoiceField>
            ) : scope.siteName ? (
              <ScopeNote name={scope.siteName} />
            ) : null}
            <ChoiceField
              id="gorev-durum"
              label="Durum"
              value={status ?? ""}
              onChange={(event) => setFilter("durum", event.target.value)}
            >
              <option value="">Tüm durumlar</option>
              <option value="bekliyor">Bekliyor</option>
              <option value="devam">Devam ediyor</option>
              <option value="tamamlandi">Tamamlandı</option>
            </ChoiceField>
            {showPeople ? (
              <ChoiceField
                id="gorev-kisi"
                label="Kişi"
                value={assigneeId ?? ""}
                disabled={assigneesLoading}
                error={assigneesError ?? undefined}
                onChange={(event) => setFilter("kisi", event.target.value)}
              >
                <option value="">Tüm kişiler</option>
                {assignees.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.fullName}
                  </option>
                ))}
              </ChoiceField>
            ) : null}
            {showPeople && hasMoreAssignees ? (
              <p className="text-helper text-muted">Kişi listesinde ilk 100 üye vardır.</p>
            ) : null}
          </FilterBar>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
          ) : null}
          {loading ? (
            <Skeleton />
          ) : error ? (
            <Alert>{error}</Alert>
          ) : rows.length === 0 ? (
            <EmptyState
              icon="tasks"
              title={
                status || (mode === "manage" && assigneeId)
                  ? "Bu süzgeçte görev yok."
                  : scope.siteId
                    ? "Bu şantiyede görev yok."
                    : "Henüz görev yok."
              }
              description={
                mode === "manage" ? "Yeni görev ekleyin." : "Size görev atanınca burada görünür."
              }
              action={
                mode === "manage" ? (
                <Button icon="plus" onClick={() => navigate(newPath)}>
                  Yeni görev
                </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <StatusSummary
                title="Görev dağılımı"
                segments={(["bekliyor", "devam", "tamamlandi"] as const).map((key) => ({
                  label: TASK_STATUS_LABEL[key],
                  tone: STATUS_TONE[key],
                  count: rows.filter((row) => row.status === key).length,
                }))}
              />
              <DataTable
                caption={mode === "own" ? "Görevlerim" : "Görev listesi"}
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
