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
  announcementsPath,
  createAnnouncement,
  parseAnnouncementForm,
  readAnnouncement,
  updateAnnouncement,
} from "./api.ts";

export function AnnouncementForm() {
  const navigate = useNavigate();
  const { announcementId } = useParams();
  const { profile } = useSession();
  const editing = Boolean(announcementId);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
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
      announcementId ? readAnnouncement(announcementId) : Promise.resolve(null),
    ])
      .then(([result, record]) => {
        if (cancelled) {
          return;
        }
        setSites(result.rows);
        setHasMoreSites(result.hasMore);
        if (announcementId && !record) {
          setLoadError("Kayıt bulunamadı.");
          return;
        }
        if (record) {
          setSiteId(record.siteId);
          setTitle(record.title);
          setBody(record.body);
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
  }, [announcementId, profile]);

  if (!profile || profile.role === "calisan") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  const listPath = announcementsPath(profile.role);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role === "calisan") {
      return;
    }
    setFormError(null);
    const parsed = parseAnnouncementForm({ siteId, title, body });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "announcement-site": "Şantiye seçin." });
      focusFirst({ "announcement-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      if (announcementId) {
        await updateAnnouncement(announcementId, parsed.value);
        navigate(listPath, { replace: true, state: { notice: "Duyuru güncellendi." } });
        return;
      }
      await createAnnouncement(parsed.value, profile.id);
      navigate(listPath, { replace: true, state: { notice: "Duyuru kaydedildi." } });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Duyuru kaydedilemedi.");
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
        <PageHeader icon="megaphone" back={listPath} title={editing ? "Duyuruyu düzenle" : "Yeni duyuru"} />
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Duyuru için önce şantiye ekleyin."
              : "Duyuruyu, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
        {profile.role === "admin" ? (
          <Button
            className="w-full sm:w-auto"
            onClick={() => navigate("/admin/santiyeler/yeni")}
          >
            Yeni şantiye
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="megaphone" back={listPath} title={editing ? "Duyuruyu düzenle" : "Yeni duyuru"} />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="megaphone"
        tips={[
          "Duyuruyu seçilen şantiyeye bağlı herkes görür.",
          "Başlık kısa olsun; tarih, saat ve yer metinde yazsın.",
          "Kaydedilen duyurunun şantiyesi değişmez.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="announcement-site"
            label="Şantiye"
            required
            value={siteId}
            disabled={editing}
            error={fieldErrors["announcement-site"]}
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
            id="announcement-title"
            label="Başlık"
            required
            maxLength={160}
            value={title}
            error={fieldErrors["announcement-title"]}
            onChange={(event) => setTitle(event.target.value)}
          />
          <TextArea
            id="announcement-body"
            label="Metin"
            required
            maxLength={4000}
            value={body}
            error={fieldErrors["announcement-body"]}
            onChange={(event) => setBody(event.target.value)}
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
