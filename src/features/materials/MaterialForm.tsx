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
  createMaterial,
  formatAmount,
  materialsPath,
  parseMaterialEditForm,
  parseMaterialForm,
  readMaterial,
  updateMaterial,
} from "./api.ts";

export function MaterialForm() {
  const navigate = useNavigate();
  const { materialId } = useParams();
  const { profile } = useSession();
  const editing = Boolean(materialId);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [quantity, setQuantity] = useState("");
  const [savedQuantity, setSavedQuantity] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!profile || profile.role === "calisan") {
      return;
    }
    let cancelled = false;
    void Promise.all([
      listSiteChoices(),
      materialId ? readMaterial(materialId) : Promise.resolve(null),
    ])
      .then(([result, record]) => {
        if (cancelled) {
          return;
        }
        setSites(result.rows);
        setHasMoreSites(result.hasMore);
        if (materialId && !record) {
          setLoadError("Kayıt bulunamadı.");
          return;
        }
        if (record) {
          setSiteId(record.siteId);
          setName(record.name);
          setUnit(record.unit);
          setSavedQuantity(formatAmount(record.quantity, record.unit));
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
  }, [materialId, profile]);

  if (!profile || profile.role === "calisan") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  const listPath = materialsPath(profile.role);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role === "calisan") {
      return;
    }
    setFormError(null);
    if (materialId) {
      const parsed = parseMaterialEditForm({ name, unit });
      if (!parsed.ok) {
        setFieldErrors(parsed.errors);
        focusFirst(parsed.errors);
        return;
      }
      setFieldErrors({});
      setPending(true);
      try {
        await updateMaterial(materialId, parsed.value);
        navigate(listPath, { replace: true, state: { notice: "Malzeme kartı güncellendi." } });
      } catch (caught) {
        setFormError(caught instanceof Error ? caught.message : "Malzeme kaydedilemedi.");
        setPending(false);
      }
      return;
    }
    const parsed = parseMaterialForm({ siteId, name, unit, quantity });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "material-site": "Şantiye seçin." });
      focusFirst({ "material-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await createMaterial(parsed.value);
      navigate(listPath, { replace: true, state: { notice: "Malzeme kartı kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Malzeme kaydedilemedi.");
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
        <PageHeader icon="package" back={listPath} title={editing ? "Malzemeyi düzenle" : "Yeni malzeme"} />
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Malzeme için önce şantiye ekleyin."
              : "Malzeme kartını, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="package" back={listPath} title={editing ? "Malzemeyi düzenle" : "Yeni malzeme"} />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="package"
        tips={[
          "Her malzeme için şantiyede bir kart açılır.",
          "Başlangıç miktarı yalnızca ilk kayıtta yazılır.",
          "Sonraki artış ve azalışlar Stok ekranından girilir.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="material-site"
            label="Şantiye"
            required
            value={siteId}
            disabled={editing}
            error={fieldErrors["material-site"]}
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
            id="material-name"
            label="Ad"
            required
            maxLength={160}
            value={name}
            error={fieldErrors["material-name"]}
            onChange={(event) => setName(event.target.value)}
          />
          {editing ? (
            <>
              <p className="rounded-control bg-subtle px-4 py-3 text-body">
                Miktar: <span className="font-semibold tabular-nums">{savedQuantity}</span>
              </p>
              <p className="text-helper text-muted">
                Miktar stok hareketiyle değişir. Kart üzerinden yazılmaz.
              </p>
              <TextField
                id="material-unit"
                label="Birim"
                required
                maxLength={20}
                value={unit}
                error={fieldErrors["material-unit"]}
                onChange={(event) => setUnit(event.target.value)}
              />
            </>
          ) : (
            <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <TextField
                id="material-quantity"
                label="Başlangıç miktarı"
                required
                inputMode="decimal"
                value={quantity}
                error={fieldErrors["material-quantity"]}
                onChange={(event) => setQuantity(event.target.value)}
              />
              <TextField
                id="material-unit"
                label="Birim"
                required
                maxLength={20}
                value={unit}
                error={fieldErrors["material-unit"]}
                onChange={(event) => setUnit(event.target.value)}
              />
            </div>
          )}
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
