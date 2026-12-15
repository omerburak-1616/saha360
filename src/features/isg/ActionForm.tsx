import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { focusFirst, isUuid } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import {
  canManageIsg,
  createAction,
  isgPath,
  listHazardOptions,
  listIncidentOptions,
  listIsgAssignees,
  parseActionForm,
} from "./api.ts";
import type { AssigneeChoice, SourceChoice } from "./api.ts";
import { IsgDisclaimer, IsgSectionNav } from "./chrome.tsx";

export function ActionForm() {
  const navigate = useNavigate();
  const { profile } = useSession();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [source, setSource] = useState<"hazard" | "incident">("hazard");
  const [sourceId, setSourceId] = useState("");
  const [records, setRecords] = useState<SourceChoice[]>([]);
  const [hasMoreRecords, setHasMoreRecords] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);
  const [assigneeId, setAssigneeId] = useState("");
  const [assignees, setAssignees] = useState<AssigneeChoice[]>([]);
  const [hasMoreAssignees, setHasMoreAssignees] = useState(false);
  const [assigneeError, setAssigneeError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const allowed = profile !== null && canManageIsg(profile.role);

  useEffect(() => {
    if (!allowed) {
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
        if (!cancelled) {
          setLoadError(caught instanceof Error ? caught.message : "Şantiyeler alınamadı.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [allowed]);

  useEffect(() => {
    if (!allowed || !isUuid(siteId)) {
      return;
    }
    let cancelled = false;
    const site = siteId;
    void listIsgAssignees(site)
      .then((result) => {
        if (!cancelled) {
          setAssignees(result.rows);
          setHasMoreAssignees(result.hasMore);
          setAssigneeError(null);
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setAssignees([]);
          setAssigneeError(caught instanceof Error ? caught.message : "Üyeler alınamadı.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [allowed, siteId]);

  useEffect(() => {
    if (!allowed || !isUuid(siteId)) {
      return;
    }
    let cancelled = false;
    const site = siteId;
    const load = source === "hazard" ? listHazardOptions(site) : listIncidentOptions(site);
    void load
      .then((result) => {
        if (!cancelled) {
          setRecords(result.rows);
          setHasMoreRecords(result.hasMore);
          setRecordsError(null);
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setRecords([]);
          setRecordsError(caught instanceof Error ? caught.message : "Kayıtlar alınamadı.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [allowed, siteId, source]);

  if (!profile || !allowed) {
    return (
      <p role="alert" className="text-body text-danger">
        Bu işlem için yetkiniz yok.
      </p>
    );
  }

  const listPath = isgPath(profile.role).actions;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !canManageIsg(profile.role)) {
      return;
    }
    setFormError(null);
    const parsed = parseActionForm({ siteId, source, sourceId, title, assigneeId, dueDate });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "action-site": "Şantiye seçin." });
      focusFirst({ "action-site": "Şantiye seçin." });
      return;
    }
    if (!assignees.some((person) => person.id === parsed.value.assigneeId)) {
      setFieldErrors({ "action-assignee": "Atanan kişiyi seçin." });
      focusFirst({ "action-assignee": "Atanan kişiyi seçin." });
      return;
    }
    if (!records.some((record) => record.id === parsed.value.sourceId)) {
      setFieldErrors({ "action-record": "Kayıt seçin." });
      focusFirst({ "action-record": "Kayıt seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await createAction(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Düzeltici iş kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Düzeltici iş kaydedilemedi.");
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
        <h1 className="text-heading font-semibold">Yeni düzeltici iş</h1>
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Önce bir şantiye oluşturun."
              : "İşi, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <h1 className="text-heading font-semibold">Yeni düzeltici iş</h1>
      <IsgSectionNav role={profile.role} />
      <IsgDisclaimer />
      {formError ? (
        <p role="alert" className="text-body text-danger">
          {formError}
        </p>
      ) : null}
      <Card>
        <form noValidate className="flex max-w-xl flex-col gap-4" onSubmit={onSubmit}>
          <ChoiceField
            id="action-site"
            label="Şantiye"
            required
            value={siteId}
            error={fieldErrors["action-site"]}
            onChange={(event) => {
              setSiteId(event.target.value);
              setSourceId("");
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
          <ChoiceField
            id="action-source"
            label="Kayıt türü"
            required
            value={source}
            error={fieldErrors["action-source"]}
            onChange={(event) => {
              const next = event.target.value === "incident" ? "incident" : "hazard";
              setSource(next);
              setSourceId("");
            }}
          >
            <option value="hazard">Tehlike</option>
            <option value="incident">Kaza veya ramak kala</option>
          </ChoiceField>
          <ChoiceField
            id="action-record"
            label="Kayıt"
            required
            value={sourceId}
            error={fieldErrors["action-record"]}
            onChange={(event) => setSourceId(event.target.value)}
          >
            <option value="">Seçin</option>
            {records.map((record) => (
              <option key={record.id} value={record.id}>
                {record.title}
              </option>
            ))}
          </ChoiceField>
          {recordsError ? (
            <p role="alert" className="text-helper text-danger">
              {recordsError}
            </p>
          ) : null}
          {hasMoreRecords ? (
            <p className="text-helper text-muted">Listede bu şantiyenin ilk 20 kaydı vardır.</p>
          ) : null}
          <TextField
            id="action-title"
            label="Başlık"
            required
            maxLength={160}
            value={title}
            error={fieldErrors["action-title"]}
            onChange={(event) => setTitle(event.target.value)}
          />
          <ChoiceField
            id="action-assignee"
            label="Atanan kişi"
            required
            value={assigneeId}
            error={fieldErrors["action-assignee"]}
            onChange={(event) => setAssigneeId(event.target.value)}
          >
            <option value="">Seçin</option>
            {assignees.map((person) => (
              <option key={person.id} value={person.id}>
                {person.fullName}
              </option>
            ))}
          </ChoiceField>
          {assigneeError ? (
            <p role="alert" className="text-helper text-danger">
              {assigneeError}
            </p>
          ) : null}
          {hasMoreAssignees ? (
            <p className="text-helper text-muted">Listede bu şantiyenin ilk 20 üyesi vardır.</p>
          ) : null}
          <TextField
            id="action-due"
            label="Son tarih"
            type="date"
            value={dueDate}
            error={fieldErrors["action-due"]}
            onChange={(event) => setDueDate(event.target.value)}
          />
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
