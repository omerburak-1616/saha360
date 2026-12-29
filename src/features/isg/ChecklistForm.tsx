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
import { TextField } from "../../components/ui/TextField.tsx";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import {
  canManageIsg,
  createChecklist,
  isgPath,
  parseChecklistForm,
  readChecklist,
  updateChecklist,
} from "./api.ts";
import { IsgDisclaimer, IsgSectionNav } from "./chrome.tsx";

export function ChecklistForm() {
  const navigate = useNavigate();
  const { checklistId } = useParams();
  const { profile } = useSession();
  const editing = Boolean(checklistId);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [title, setTitle] = useState("");
  const [items, setItems] = useState<string[]>([""]);
  const [itemIds, setItemIds] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const allowed = profile !== null && canManageIsg(profile.role);

  useEffect(() => {
    if (!allowed) {
      return;
    }
    let cancelled = false;
    void Promise.all([
      listSiteChoices(),
      checklistId ? readChecklist(checklistId) : Promise.resolve(null),
    ])
      .then(([result, record]) => {
        if (cancelled) {
          return;
        }
        setSites(result.rows);
        setHasMoreSites(result.hasMore);
        if (checklistId && !record) {
          setLoadError("Kayıt bulunamadı.");
          return;
        }
        if (record) {
          setSiteId(record.siteId);
          setTitle(record.title);
          setItems(record.items.map((item) => item.label));
          setItemIds(record.items.map((item) => item.id));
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
  }, [allowed, checklistId]);

  if (!profile || !allowed) {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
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
      if (checklistId) {
        await updateChecklist(
          checklistId,
          parsed.value.siteId,
          parsed.value.title,
          parsed.value.items.map((label, index) => ({ id: itemIds[index] ?? "", label })),
        );
        navigate(listPath, { replace: true, state: { notice: "Kontrol listesi güncellendi." } });
        return;
      }
      await createChecklist(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Kontrol listesi kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Kontrol listesi kaydedilemedi.");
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
        <PageHeader icon="clipboard" back={listPath} title={editing ? "Kontrol listesini düzenle" : "Yeni kontrol listesi"} />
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
      <PageHeader icon="clipboard" back={listPath} title={editing ? "Kontrol listesini düzenle" : "Yeni kontrol listesi"} />
      <IsgSectionNav role={profile.role} />
      <IsgDisclaimer />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="clipboard"
        tips={[
          "Her madde tek bir kontrolü anlatsın.",
          "Bir listede en fazla 30 madde olur.",
          "Kaydedilen listeye yeni madde eklenmez, metni düzeltilir.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="checklist-site"
            label="Şantiye"
            required
            value={siteId}
            disabled={editing}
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
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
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
              {!editing && items.length > 1 ? (
                <Button
                  variant="dangerOutline"
                  size="sm"
                  icon="trash"
                  className="w-full sm:w-fit"
                  disabled={pending}
                  onClick={() => setItems(items.filter((_, itemIndex) => itemIndex !== index))}
                >
                  Kaldır
                </Button>
              ) : null}
            </div>
          ))}
          {!editing && items.length < 30 ? (
            <Button
              variant="secondary"
              icon="plus"
              className="w-full sm:w-auto"
              disabled={pending}
              onClick={() => setItems([...items, ""])}
            >
              Madde ekle
            </Button>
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
