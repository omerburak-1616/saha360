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
import { istanbulToday } from "../../lib/format.ts";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import {
  createFinanceEntry,
  parseFinanceForm,
  readFinanceEntry,
  updateFinanceEntry,
} from "./api.ts";

export function FinanceForm() {
  const navigate = useNavigate();
  const { entryId } = useParams();
  const { profile } = useSession();
  const editing = Boolean(entryId);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [kind, setKind] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [entryDate, setEntryDate] = useState(istanbulToday);
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!profile || profile.role !== "admin") {
      return;
    }
    let cancelled = false;
    void Promise.all([
      listSiteChoices(),
      entryId ? readFinanceEntry(entryId) : Promise.resolve(null),
    ])
      .then(([result, record]) => {
        if (cancelled) {
          return;
        }
        setSites(result.rows);
        setHasMoreSites(result.hasMore);
        if (entryId && !record) {
          setLoadError("Kayıt bulunamadı.");
          return;
        }
        if (record) {
          setSiteId(record.siteId);
          setKind(record.kind);
          setAmount(String(record.amount).replace(".", ","));
          setCategory(record.category);
          setEntryDate(record.entryDate);
          setNote(record.note);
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
  }, [entryId, profile]);

  if (!profile || profile.role !== "admin") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role !== "admin") {
      return;
    }
    setFormError(null);
    const parsed = parseFinanceForm({ siteId, kind, amount, category, entryDate, note });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "finance-site": "Şantiye seçin." });
      focusFirst({ "finance-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      if (entryId) {
        await updateFinanceEntry(entryId, parsed.value);
        navigate("/admin/finans", {
          replace: true,
          state: { notice: "Kayıt güncellendi." },
        });
        return;
      }
      await createFinanceEntry(parsed.value, profile.id);
      navigate("/admin/finans", {
        replace: true,
        state: { notice: parsed.value.kind === "gelir" ? "Gelir kaydedildi." : "Gider kaydedildi." },
      });
    } catch (caught) {
      setFormError(
        caught instanceof Error
          ? caught.message
          : editing
            ? "Kayıt güncellenemedi."
            : "Kayıt eklenemedi.",
      );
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
        <PageHeader icon="wallet" back={"/admin/finans"} title={editing ? "Kaydı düzenle" : "Yeni kayıt"} />
        <EmptyState
          title="Henüz şantiye yok."
          description="Gelir veya gider için önce şantiye ekleyin."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="wallet" back={"/admin/finans"} title={editing ? "Kaydı düzenle" : "Yeni kayıt"} />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="wallet"
        tips={[
          "Gelir ve gider kayıtlarını yalnızca Admin görür.",
          "Tutarı virgülle yazabilirsiniz: 1250,50",
          "Kategori, listede kaydın adı olarak görünür.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="finance-site"
            label="Şantiye"
            required
            value={siteId}
            error={fieldErrors["finance-site"]}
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
            id="finance-kind"
            label="Tür"
            required
            value={kind}
            error={fieldErrors["finance-kind"]}
            onChange={(event) => setKind(event.target.value)}
          >
            <option value="">Seçin</option>
            <option value="gelir">Gelir</option>
            <option value="gider">Gider</option>
          </ChoiceField>
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <TextField
              id="finance-amount"
              label="Tutar"
              required
              inputMode="decimal"
              hint="Sıfırdan büyük. Örnek: 1250,50"
              value={amount}
              error={fieldErrors["finance-amount"]}
              onChange={(event) => setAmount(event.target.value)}
            />
            <TextField
              id="finance-date"
              label="Tarih"
              required
              type="date"
              value={entryDate}
              error={fieldErrors["finance-date"]}
              onChange={(event) => setEntryDate(event.target.value)}
            />
          </div>
          <TextField
            id="finance-category"
            label="Kategori"
            required
            maxLength={80}
            value={category}
            error={fieldErrors["finance-category"]}
            onChange={(event) => setCategory(event.target.value)}
          />
          <TextArea
            id="finance-note"
            label="Not"
            rows={4}
            maxLength={500}
            value={note}
            error={fieldErrors["finance-note"]}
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
              onClick={() => navigate("/admin/finans")}
            >
              Vazgeç
            </Button>
          </div>
        </form>
      </FormLayout>
    </div>
  );
}
