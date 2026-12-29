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
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import { createRequest, parseRequestForm, requestsPath } from "./api.ts";

export function RequestForm() {
  const navigate = useNavigate();
  const { profile } = useSession();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!profile || profile.role !== "calisan") {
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

  if (!profile || profile.role !== "calisan") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  const listPath = requestsPath(profile.role);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role !== "calisan") {
      return;
    }
    setFormError(null);
    const parsed = parseRequestForm({ siteId, name, unit, quantity, note });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "request-site": "Şantiye seçin." });
      focusFirst({ "request-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await createRequest(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Talep kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Talep kaydedilemedi.");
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
        <PageHeader icon="inbox" back={listPath} title="Yeni talep" />
        <EmptyState
          title="Bağlı şantiye yok."
          description="Talebi, adminin bağladığı şantiyeye yazabilirsiniz."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="inbox" back={listPath} title="Yeni talep" />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="inbox"
        tips={[
          "Talep önce Beklemede görünür, şef veya admin karar verir.",
          "Onaylanan miktar şantiye stoğundan düşer.",
          "Malzeme adını depodaki adıyla yazın.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="request-site"
            label="Şantiye"
            required
            value={siteId}
            error={fieldErrors["request-site"]}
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
            id="request-name"
            label="Ad"
            required
            maxLength={160}
            value={name}
            error={fieldErrors["request-name"]}
            onChange={(event) => setName(event.target.value)}
          />
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <TextField
              id="request-quantity"
              label="Miktar"
              required
              inputMode="decimal"
              value={quantity}
              error={fieldErrors["request-quantity"]}
              onChange={(event) => setQuantity(event.target.value)}
            />
            <TextField
              id="request-unit"
              label="Birim"
              required
              maxLength={20}
              value={unit}
              error={fieldErrors["request-unit"]}
              onChange={(event) => setUnit(event.target.value)}
            />
          </div>
          <TextArea
            id="request-note"
            label="Açıklama"
            maxLength={500}
            value={note}
            error={fieldErrors["request-note"]}
            onChange={(event) => setNote(event.target.value)}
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
