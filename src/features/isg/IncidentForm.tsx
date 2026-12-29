import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { FormLayout } from "../../components/ui/FormLayout.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { TextArea } from "../../components/ui/TextArea.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { istanbulToday } from "../../lib/format.ts";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import { INCIDENT_KIND_LABEL, createIncident, isgPath, parseIncidentForm } from "./api.ts";
import { IsgDisclaimer, IsgSectionNav } from "./chrome.tsx";

export function IncidentForm() {
  const navigate = useNavigate();
  const { profile } = useSession();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [kind, setKind] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [happenedOn, setHappenedOn] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!profile) {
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
  }, [profile]);

  if (!profile) {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  const listPath = isgPath(profile.role).incidents;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) {
      return;
    }
    setFormError(null);
    const parsed = parseIncidentForm({ siteId, kind, title, description, happenedOn });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "incident-site": "Şantiye seçin." });
      focusFirst({ "incident-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await createIncident(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Olay kaydı oluşturuldu." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Olay kaydedilemedi.");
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
        <PageHeader icon="file" back={listPath} title="Yeni kaza veya ramak kala" />
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Önce bir şantiye oluşturun."
              : "Kaydı, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="file" back={listPath} title="Yeni kaza veya ramak kala" />
      <IsgSectionNav role={profile.role} />
      <IsgDisclaimer />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="file"
        tips={[
          "Ramak kala, zarar doğmadan atlatılan olaydır.",
          "Olay tarihi bugünden ileri olamaz.",
          "Ne olduğunu, yorum katmadan sırasıyla yazın.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="incident-site"
            label="Şantiye"
            required
            value={siteId}
            error={fieldErrors["incident-site"]}
            onChange={(event) => setSiteId(event.target.value)}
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
          <ChoiceField
            id="incident-kind"
            label="Tür"
            required
            value={kind}
            error={fieldErrors["incident-kind"]}
            onChange={(event) => setKind(event.target.value)}
          >
            <option value="">Seçin</option>
            <option value="kaza">{INCIDENT_KIND_LABEL.kaza}</option>
            <option value="ramak_kala">{INCIDENT_KIND_LABEL.ramak_kala}</option>
          </ChoiceField>
          <TextField
            id="incident-title"
            label="Başlık"
            required
            maxLength={160}
            value={title}
            error={fieldErrors["incident-title"]}
            onChange={(event) => setTitle(event.target.value)}
          />
          <TextArea
            id="incident-description"
            label="Açıklama"
            required
            maxLength={2000}
            value={description}
            error={fieldErrors["incident-description"]}
            onChange={(event) => setDescription(event.target.value)}
          />
          <TextField
            id="incident-date"
            label="Olay tarihi"
            required
            type="date"
            max={istanbulToday()}
            value={happenedOn}
            error={fieldErrors["incident-date"]}
            onChange={(event) => setHappenedOn(event.target.value)}
          />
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
