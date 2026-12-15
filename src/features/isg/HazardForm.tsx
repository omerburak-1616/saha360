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
import { LEVEL_LABEL, createHazard, isgPath, parseHazardForm } from "./api.ts";
import { IsgDisclaimer, IsgSectionNav } from "./chrome.tsx";

export function HazardForm() {
  const navigate = useNavigate();
  const { profile } = useSession();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [place, setPlace] = useState("");
  const [level, setLevel] = useState("");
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
      <p role="alert" className="text-body text-danger">
        Bu işlem için yetkiniz yok.
      </p>
    );
  }

  const listPath = isgPath(profile.role).hazards;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) {
      return;
    }
    setFormError(null);
    const parsed = parseHazardForm({ siteId, title, description, place, level });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "hazard-site": "Şantiye seçin." });
      focusFirst({ "hazard-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await createHazard(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Tehlike bildirimi kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Tehlike kaydedilemedi.");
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
        <h1 className="text-heading font-semibold">Yeni tehlike bildirimi</h1>
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Önce bir şantiye oluşturun."
              : "Bildirimi, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <h1 className="text-heading font-semibold">Yeni tehlike bildirimi</h1>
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
            id="hazard-site"
            label="Şantiye"
            required
            value={siteId}
            error={fieldErrors["hazard-site"]}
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
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          <TextField
            id="hazard-title"
            label="Başlık"
            required
            maxLength={160}
            value={title}
            error={fieldErrors["hazard-title"]}
            onChange={(event) => setTitle(event.target.value)}
          />
          <TextArea
            id="hazard-description"
            label="Açıklama"
            required
            maxLength={2000}
            value={description}
            error={fieldErrors["hazard-description"]}
            onChange={(event) => setDescription(event.target.value)}
          />
          <TextField
            id="hazard-place"
            label="Yer"
            required
            maxLength={160}
            value={place}
            error={fieldErrors["hazard-place"]}
            onChange={(event) => setPlace(event.target.value)}
          />
          <ChoiceField
            id="hazard-level"
            label="Düzey"
            required
            value={level}
            error={fieldErrors["hazard-level"]}
            hint="Düzey yalnızca izleme etiketidir."
            onChange={(event) => setLevel(event.target.value)}
          >
            <option value="">Seçin</option>
            <option value="dusuk">{LEVEL_LABEL.dusuk}</option>
            <option value="orta">{LEVEL_LABEL.orta}</option>
            <option value="yuksek">{LEVEL_LABEL.yuksek}</option>
          </ChoiceField>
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
