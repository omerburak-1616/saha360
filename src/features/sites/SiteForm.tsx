import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { FormLayout } from "../../components/ui/FormLayout.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { TextArea } from "../../components/ui/TextArea.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { parseSiteForm, readSite, saveSite } from "./api.ts";

export function SiteForm() {
  const { siteId } = useParams();
  const navigate = useNavigate();
  const { profile } = useSession();
  const editing = Boolean(siteId);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!siteId) {
      return;
    }
    let cancelled = false;
    void readSite(siteId)
      .then((site) => {
        if (cancelled) {
          return;
        }
        if (!site) {
          setLoadError("Kayıt bulunamadı.");
          return;
        }
        setName(site.name);
        setLocation(site.location);
        setStatus(site.status);
        setStartDate(site.start_date ?? "");
        setDescription(site.description);
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setLoadError(caught instanceof Error ? caught.message : "Kayıt bulunamadı.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [siteId]);

  if (profile?.role !== "admin") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const parsed = parseSiteForm({ name, location, status, startDate, description });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await saveSite(siteId ?? null, parsed.value);
      navigate("/admin/santiyeler", {
        replace: true,
        state: { notice: "Şantiye kaydedildi." },
      });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Şantiye kaydedilemedi.");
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

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="building" back={"/admin/santiyeler"} title={editing ? "Şantiyeyi düzenle" : "Yeni şantiye"} />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="building"
        tips={[
          "Ad ve durum zorunludur, diğer alanlar sonra da yazılabilir.",
          "Şantiye kaydedilince personel, görev ve stok ona bağlanabilir.",
          "İlişkili kaydı olan şantiye silinemez.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <TextField
            id="site-name"
            label="Ad"
            required
            maxLength={160}
            value={name}
            error={fieldErrors["site-name"]}
            onChange={(event) => setName(event.target.value)}
          />
          <TextField
            id="site-location"
            label="Konum"
            maxLength={160}
            value={location}
            error={fieldErrors["site-location"]}
            onChange={(event) => setLocation(event.target.value)}
          />
          <ChoiceField
            id="site-status"
            label="Durum"
            required
            value={status}
            error={fieldErrors["site-status"]}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Seçin</option>
            <option value="planli">Planlı</option>
            <option value="devam">Devam ediyor</option>
            <option value="tamamlandi">Tamamlandı</option>
          </ChoiceField>
          <TextField
            id="site-start"
            label="Başlangıç"
            type="date"
            value={startDate}
            error={fieldErrors["site-start"]}
            onChange={(event) => setStartDate(event.target.value)}
          />
          <TextArea
            id="site-description"
            label="Açıklama"
            maxLength={2000}
            value={description}
            error={fieldErrors["site-description"]}
            onChange={(event) => setDescription(event.target.value)}
          />
          <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row">
            <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
              {pending ? "Kaydediliyor" : "Kaydet"}
            </Button>
            <Button
              variant="secondary"
              className="w-full sm:w-auto"
              disabled={pending}
              onClick={() => navigate("/admin/santiyeler")}
            >
              Vazgeç
            </Button>
          </div>
        </form>
      </FormLayout>
    </div>
  );
}
