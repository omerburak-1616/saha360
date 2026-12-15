import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { TextArea } from "../../components/ui/TextArea.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import { createTask, listSiteAssignees, parseTaskForm, tasksPath } from "./api.ts";
import type { AssigneeChoice } from "./api.ts";

export function TaskForm() {
  const navigate = useNavigate();
  const { profile } = useSession();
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
    void listSiteChoices()
      .then((result) => {
        if (cancelled) {
          return;
        }
        setSites(result.rows);
        setHasMoreSites(result.hasMore);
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
  }, [profile]);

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
          result.rows.some((row) => row.id === current) ? current : "",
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
      <p role="alert" className="text-body text-danger">
        Bu işlem için yetkiniz yok.
      </p>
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
    if (!assignees.some((person) => person.id === parsed.value.assigneeId)) {
      setFieldErrors({ "task-assignee": "Atanan kişi bu şantiyenin üyesi olmalıdır." });
      focusFirst({ "task-assignee": "Atanan kişi bu şantiyenin üyesi olmalıdır." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await createTask(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Görev kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Görev kaydedilemedi.");
      setPending(false);
    }
  }

  if (loading) {
    return <Spinner />;
  }
  if (loadError) {
    return (
      <p role="alert" className="text-body text-danger">
        {loadError}
      </p>
    );
  }
  if (sites.length === 0) {
    return (
      <div className="flex flex-col gap-section">
        <h1 className="text-heading font-semibold">Yeni görev</h1>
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
      <h1 className="text-heading font-semibold">Yeni görev</h1>
      {formError ? (
        <p role="alert" className="text-body text-danger">
          {formError}
        </p>
      ) : null}
      <Card>
        <form noValidate className="flex max-w-xl flex-col gap-4" onSubmit={onSubmit}>
          <ChoiceField
            id="task-site"
            label="Şantiye"
            required
            value={siteId}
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
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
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
            <p className="text-helper text-muted">Listede ilk 20 üye vardır.</p>
          ) : null}
          <div className="flex flex-col gap-4 sm:flex-row">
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
      </Card>
    </div>
  );
}
