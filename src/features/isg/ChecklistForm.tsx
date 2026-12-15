import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import { canManageIsg, createChecklist, isgPath, parseChecklistForm } from "./api.ts";
import { IsgDisclaimer, IsgSectionNav } from "./chrome.tsx";

export function ChecklistForm() {
  const navigate = useNavigate();
  const { profile } = useSession();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [title, setTitle] = useState("");
  const [items, setItems] = useState<string[]>([""]);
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

  if (!profile || !allowed) {
    return (
      <p role="alert" className="text-body text-danger">
        Bu işlem için yetkiniz yok.
      </p>
    );
  }

  const listPath = isgPath(profile.role).checklists;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !canManageIsg(profile.role)) {
      return;
    }
    setFormError(null);
    const parsed = parseChecklistForm({ siteId, title, items });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "checklist-site": "Şantiye seçin." });
      focusFirst({ "checklist-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await createChecklist(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Kontrol listesi kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Kontrol listesi kaydedilemedi.");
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
        <h1 className="text-heading font-semibold">Yeni kontrol listesi</h1>
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Önce bir şantiye oluşturun."
              : "Listeyi, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <h1 className="text-heading font-semibold">Yeni kontrol listesi</h1>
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
            id="checklist-site"
            label="Şantiye"
            required
            value={siteId}
            error={fieldErrors["checklist-site"]}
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
            id="checklist-title"
            label="Başlık"
            required
            maxLength={160}
            value={title}
            error={fieldErrors["checklist-title"]}
            onChange={(event) => setTitle(event.target.value)}
          />
          {items.map((item, index) => (
            <div key={index} className="flex flex-col gap-2">
              <TextField
                id={`checklist-item-${index}`}
                label={`Madde ${index + 1}`}
                required
                maxLength={200}
                value={item}
                error={fieldErrors[`checklist-item-${index}`]}
                onChange={(event) => {
                  const next = [...items];
                  next[index] = event.target.value;
                  setItems(next);
                }}
              />
              {items.length > 1 ? (
                <Button
                  variant="secondary"
                  className="w-full sm:w-auto"
                  disabled={pending}
                  onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}
                >
                  Kaldır
                </Button>
              ) : null}
            </div>
          ))}
          {items.length < 30 ? (
            <Button
              variant="secondary"
              className="w-full sm:w-auto"
              disabled={pending}
              onClick={() => setItems([...items, ""])}
            >
              Madde ekle
            </Button>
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
