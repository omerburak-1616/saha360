import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import {
  linkMember,
  listLinkedSites,
  parsePersonnelForm,
  readPersonnel,
  saveProfile,
  unlinkMember,
} from "./api.ts";
import type { LinkedSite } from "./api.ts";

export function PersonnelForm() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useSession();
  const editing = Boolean(userId);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [accountId, setAccountId] = useState(userId ?? "");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [siteId, setSiteId] = useState("");
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [linkedSites, setLinkedSites] = useState<LinkedSite[]>([]);
  const [linkedHasMore, setLinkedHasMore] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const initialNotice = location.state as { notice?: string; tone?: "success" | "danger" } | null;
  const [notice, setNotice] = useState<string | null>(initialNotice?.notice ?? null);
  const [noticeTone, setNoticeTone] = useState<"success" | "danger">(
    initialNotice?.tone ?? "success",
  );
  const [pending, setPending] = useState(false);
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      listSiteChoices(),
      userId ? readPersonnel(userId) : Promise.resolve(null),
      userId ? listLinkedSites(userId) : Promise.resolve({ sites: [], hasMore: false }),
    ])
      .then(([choices, account, links]) => {
        if (cancelled) {
          return;
        }
        setSites(choices.rows);
        setHasMoreSites(choices.hasMore);
        if (userId && !account) {
          setLoadError("Kayıt bulunamadı.");
          return;
        }
        if (account) {
          setAccountId(account.id);
          setFullName(account.fullName);
          setRole(account.role);
          setIsActive(account.isActive);
        }
        setLinkedSites(links.sites);
        setLinkedHasMore(links.hasMore);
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
  }, [userId]);

  if (profile?.role !== "admin") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    const parsed = parsePersonnelForm({
      id: editing ? (userId ?? "") : accountId,
      fullName,
      role,
      isActive,
      requireId: !editing,
    });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!editing && siteId !== "" && !sites.some((site) => site.id === siteId)) {
      setFieldErrors({ "person-site": "Şantiye seçin." });
      focusFirst({ "person-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await saveProfile(parsed.value, editing ? "edit" : "create");
      if (!editing && siteId !== "") {
        try {
          await linkMember(siteId, parsed.value.id);
        } catch (caught) {
          navigate(`/admin/personel/${parsed.value.id}`, {
            replace: true,
            state: {
              notice:
                caught instanceof Error ? caught.message : "Şantiye bağı kurulamadı.",
              tone: "danger",
            },
          });
          return;
        }
      }
      navigate("/admin/personel", {
        replace: true,
        state: { notice: "Personel kaydedildi." },
      });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Personel kaydedilemedi.");
      setPending(false);
    }
  }

  async function onUnlink(siteId: string) {
    if (!userId) {
      return;
    }
    setFormError(null);
    setNotice(null);
    setLinking(true);
    try {
      await unlinkMember(siteId, userId);
      const links = await listLinkedSites(userId);
      setLinkedSites(links.sites);
      setLinkedHasMore(links.hasMore);
      setNoticeTone("success");
      setNotice("Şantiye bağı kaldırıldı.");
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Şantiye bağı kaldırılamadı.");
    } finally {
      setLinking(false);
    }
  }

  async function onLink() {
    if (!userId) {
      return;
    }
    setFormError(null);
    setNotice(null);
    if (!sites.some((site) => site.id === siteId)) {
      setFieldErrors({ "person-site": "Şantiye seçin." });
      focusFirst({ "person-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setLinking(true);
    try {
      await linkMember(siteId, userId);
      const links = await listLinkedSites(userId);
      setLinkedSites(links.sites);
      setLinkedHasMore(links.hasMore);
      setNoticeTone("success");
      setNotice("Şantiyeye bağlandı.");
      setSiteId("");
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Şantiye bağı kurulamadı.");
    } finally {
      setLinking(false);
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
      <PageHeader title={editing ? "Personeli düzenle" : "Hesap bağla"} />
      {notice ? (
        <Toast tone={noticeTone} message={notice} onClose={() => setNotice(null)} />
      ) : null}
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <Card>
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          {editing ? (
            <p className="text-body">
              <span className="font-semibold">Hesap kimliği: </span>
              {accountId}
            </p>
          ) : (
            <TextField
              id="person-id"
              label="Hesap kimliği"
              required
              autoComplete="off"
              spellCheck={false}
              hint="Bu kimlik, Supabase panelinde açtığınız kullanıcının kimliğidir. Uygulama yeni giriş hesabı açmaz."
              value={accountId}
              error={fieldErrors["person-id"]}
              onChange={(event) => setAccountId(event.target.value)}
            />
          )}
          <TextField
            id="person-name"
            label="Ad soyad"
            required
            maxLength={120}
            autoComplete="name"
            value={fullName}
            error={fieldErrors["person-name"]}
            onChange={(event) => setFullName(event.target.value)}
          />
          <ChoiceField
            id="person-role"
            label="Rol"
            required
            value={role}
            error={fieldErrors["person-role"]}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">Seçin</option>
            <option value="santiye_sefi">Şantiye şefi</option>
            <option value="calisan">Çalışan</option>
          </ChoiceField>
          <div className="flex items-start gap-3 rounded-card bg-canvas p-3">
            <input
              id="person-active"
              type="checkbox"
              className="mt-1 size-5 shrink-0 cursor-pointer accent-accent"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            <label htmlFor="person-active">
              <span className="text-body font-semibold">Aktif</span>
              <span className="block text-helper text-muted">
                İşaret kalkınca hesap pasif olur ve giriş yapamaz. Hesap silinmez.
              </span>
            </label>
          </div>
          {!editing ? (
            <ChoiceField
              id="person-site"
              label="Şantiye"
              hint="Seçilirse kayıtla birlikte bağlanır. Aynı kişi aynı şantiyeye ikinci kez bağlanamaz."
              value={siteId}
              error={fieldErrors["person-site"]}
              onChange={(event) => setSiteId(event.target.value)}
            >
              <option value="">Şimdi bağlama</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </ChoiceField>
          ) : null}
          {hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row">
            <Button type="submit" className="w-full sm:w-auto" disabled={pending || linking}>
              {pending ? "Kaydediliyor" : "Kaydet"}
            </Button>
            <Button
              variant="secondary"
              className="w-full sm:w-auto"
              disabled={pending || linking}
              onClick={() => navigate("/admin/personel")}
            >
              Vazgeç
            </Button>
          </div>
        </form>
      </Card>
      {editing ? (
        <Card title="Şantiye üyeliği">
          <div className="flex max-w-xl flex-col gap-4">
            <p className="text-body">
              {linkedSites.length === 0 ? "Bağlı şantiye yok." : "Bağlı şantiyeler"}
            </p>
            {linkedSites.map((site) => (
              <div
                key={site.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-canvas px-4 py-2"
              >
                <p className="text-body">{site.name}</p>
                <RowConfirm
                  question={`“${site.name}” bağı kaldırılsın mı? Hesap ve geçmiş kayıtlar durur.`}
                  confirmLabel="Bağı kaldır"
                  pending={linking || pending}
                  onConfirm={() => {
                    void onUnlink(site.id);
                  }}
                />
              </div>
            ))}
            {linkedHasMore ? (
              <p className="text-helper text-muted">İlk 20 bağ gösterilir.</p>
            ) : null}
            <ChoiceField
              id="person-site"
              label="Şantiye"
              hint="Aynı kişi aynı şantiyeye ikinci kez bağlanamaz."
              value={siteId}
              error={fieldErrors["person-site"]}
              onChange={(event) => setSiteId(event.target.value)}
            >
              <option value="">Seçin</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </ChoiceField>
            <Button
              className="w-full sm:w-auto"
              disabled={linking || pending}
              onClick={() => {
                void onLink();
              }}
            >
              {linking ? "Bağlanıyor" : "Şantiyeye bağla"}
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
