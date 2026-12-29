import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { FormLayout } from "../../components/ui/FormLayout.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { TextArea } from "../../components/ui/TextArea.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import {
  createTask,
  listSiteAssignees,
  parseTaskForm,
  readTask,
  tasksPath,
  updateTask,
} from "./api.ts";
import type { AssigneeChoice } from "./api.ts";

export function TaskForm() {
  const navigate = useNavigate();
  const { taskId } = useParams();
  const { profile } = useSession();
  const editing = Boolean(taskId);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [assigneeLoad, setAssigneeLoad] = useState<{
    siteId: string;
    rows: AssigneeChoice[];
    hasMore: boolean;
    error: string | null;
  } | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!profile || profile.role === "calisan") {
      return;
    }
    let cancelled = false;
    void Promise.all([listSiteChoices(), taskId ? readTask(taskId) : Promise.resolve(null)])
      .then(([result, record]) => {
        if (cancelled) {
          return;
        }
        setSites(result.rows);
        setHasMoreSites(result.hasMore);
        if (taskId && !record) {
          setLoadError("Kayıt bulunamadı.");
          return;
        }
        if (record) {
          setSiteId(record.siteId);
          setTitle(record.title);
          setDescription(record.description);
          setAssigneeId(record.assigneeId);
          setDueDate(record.dueDate);
          if (!result.rows.some((site) => site.id === record.siteId)) {
            setSites([{ id: record.siteId, name: "Kayıtlı şantiye" }, ...result.rows]);
          }
          return;
        }
        if (result.rows.length === 1) {
          setSiteId(result.rows[0].id);
        }
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setLoadError(caught instanceof Error ? caught.message : "Şantiyeler alınamadı.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [profile, taskId]);

  useEffect(() => {
    if (!profile || profile.role === "calisan" || siteId === "") {
      return;
    }
    let cancelled = false;
    void listSiteAssignees(siteId)
      .then((result) => {
        if (cancelled) {
          return;
        }
        setAssigneeLoad({
          siteId,
          rows: result.rows,
          hasMore: result.hasMore,
          error: null,
        });
        setAssigneeId((current) =>
          result.rows.some((row) => row.id === current) || current !== "" ? current : "",
        );
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setAssigneeLoad({
          siteId,
          rows: [],
          hasMore: false,
          error: caught instanceof Error ? caught.message : "Üyeler alınamadı.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [profile, siteId]);

  if (!profile || profile.role === "calisan") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  const listPath = tasksPath(profile.role);
  const assigneeMatched = assigneeLoad?.siteId === siteId ? assigneeLoad : null;
  const assignees = assigneeMatched?.rows ?? [];
  const hasMoreAssignees = assigneeMatched?.hasMore ?? false;
  const assigneesLoading = siteId !== "" && assigneeMatched === null;
  const assigneesError = assigneeMatched?.error;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role === "calisan") {
      return;
    }
    setFormError(null);
    const parsed = parseTaskForm({ siteId, title, description, assigneeId, dueDate });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "task-site": "Şantiye seçin." });
      focusFirst({ "task-site": "Şantiye seçin." });
      return;
    }
    if (
      !assignees.some((person) => person.id === parsed.value.assigneeId) &&
      !(editing && parsed.value.assigneeId === assigneeId)
    ) {
      setFieldErrors({ "task-assignee": "Atanan kişi bu şantiyenin üyesi olmalıdır." });
      focusFirst({ "task-assignee": "Atanan kişi bu şantiyenin üyesi olmalıdır." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      if (taskId) {
        await updateTask(taskId, parsed.value);
        navigate(listPath, { replace: true, state: { notice: "Görev güncellendi." } });
        return;
      }
      await createTask(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Görev kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Görev kaydedilemedi.");
      setPending(false);
    }
  }

  if (loading) {
    return <Skeleton variant="form" />;
  }
  if (loadError) {
    return (
      <Alert>{loadError}</Alert>
    );
  }
  if (sites.length === 0) {
    return (
      <div className="flex flex-col gap-section">
        <PageHeader icon="tasks" back={listPath} title={editing ? "Görevi düzenle" : "Yeni görev"} />
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Görev için önce şantiye ekleyin."
              : "Görevi, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="tasks" back={listPath} title={editing ? "Görevi düzenle" : "Yeni görev"} />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="tasks"
        tips={[
          "Kişi listesi, seçilen şantiyenin üyelerinden oluşur.",
          "Görev, atanan çalışanın Görevlerim ekranında görünür.",
          "Kaydedilen görevin şantiyesi değişmez.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="task-site"
            label="Şantiye"
            required
            value={siteId}
            disabled={editing}
            error={fieldErrors["task-site"]}
            onChange={(event) => {
              setSiteId(event.target.value);
              setAssigneeId("");
            }}
          >
            <option value="">Seçin</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name}
              </option>
            ))}
          </ChoiceField>
          {hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
          ) : null}
          <TextField
            id="task-title"
            label="Başlık"
            required
            maxLength={160}
            value={title}
            error={fieldErrors["task-title"]}
            onChange={(event) => setTitle(event.target.value)}
          />
          <TextArea
            id="task-description"
            label="Açıklama"
            maxLength={2000}
            value={description}
            error={fieldErrors["task-description"]}
            onChange={(event) => setDescription(event.target.value)}
          />
          <TextField
            id="task-due"
            label="Son tarih"
            type="date"
            required
            value={dueDate}
            error={fieldErrors["task-due"]}
            onChange={(event) => setDueDate(event.target.value)}
          />
          <ChoiceField
            id="task-assignee"
            label="Atanan kişi"
            required
            value={assigneeId}
            disabled={siteId === "" || assigneesLoading}
            error={fieldErrors["task-assignee"] ?? assigneesError ?? undefined}
            onChange={(event) => setAssigneeId(event.target.value)}
          >
            <option value="">{assigneesLoading ? "Yükleniyor" : "Seçin"}</option>
            {assigneeId !== "" && !assignees.some((person) => person.id === assigneeId) ? (
              <option value={assigneeId}>Kayıtlı kişi</option>
            ) : null}
            {assignees.map((person) => (
              <option key={person.id} value={person.id}>
                {person.fullName}
              </option>
            ))}
          </ChoiceField>
          {siteId !== "" && !assigneesLoading && !assigneesError && assignees.length === 0 ? (
            <p className="text-helper text-muted">Bu şantiyede atanacak üye yok.</p>
          ) : null}
          {hasMoreAssignees ? (
            <p className="text-helper text-muted">Listede ilk 100 üye vardır.</p>
          ) : null}
          <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row">
            <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
              {pending ? "Kaydediliyor" : "Kaydet"}
            </Button>
            <Button
              variant="secondary"
              className="w-full sm:w-auto"
              disabled={pending}
              onClick={() => navigate(listPath)}
            >
              Vazgeç
            </Button>
          </div>
        </form>
      </FormLayout>
    </div>
  );
}
