import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { FormLayout } from "../../components/ui/FormLayout.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { TextArea } from "../../components/ui/TextArea.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { focusFirst, isIsoDate, isUuid } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { listSiteChoices } from "../sites/api.ts";
import type { SiteChoice } from "../sites/api.ts";
import {
  parseDailyReportForm,
  readDailyReportSummary,
  reportsPath,
  saveDailyReport,
  todayIsoDate,
} from "./api.ts";

export function DailyReportForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { profile } = useSession();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteChoice[]>([]);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const presetSiteRaw = params.get("santiye") ?? "";
  const presetDateRaw = params.get("tarih") ?? "";
  const presetSite = isUuid(presetSiteRaw) ? presetSiteRaw : "";
  const presetDate = isIsoDate(presetDateRaw) ? presetDateRaw : "";
  const [siteId, setSiteId] = useState(presetSite);
  const [reportDate, setReportDate] = useState(presetDate !== "" ? presetDate : todayIsoDate);
  const [summary, setSummary] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!profile || profile.role === "calisan") {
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
        if (presetSite !== "") {
          setSiteId(presetSite);
          if (!result.rows.some((site) => site.id === presetSite)) {
            setSites([{ id: presetSite, name: "Kayıtlı şantiye" }, ...result.rows]);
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
  }, [presetSite, profile]);

  useEffect(() => {
    if (!profile || profile.role === "calisan" || siteId === "" || reportDate === "") {
      return;
    }
    let cancelled = false;
    void readDailyReportSummary(siteId, reportDate)
      .then((existing) => {
        if (!cancelled) {
          setSummary(existing ?? "");
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setFormError(caught instanceof Error ? caught.message : "Faaliyet raporu alınamadı.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [profile, reportDate, siteId]);

  if (!profile || profile.role === "calisan") {
    return (
      <Alert>Bu işlem için yetkiniz yok.</Alert>
    );
  }

  const listPath = reportsPath(profile.role);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profile.role === "calisan") {
      return;
    }
    setFormError(null);
    const parsed = parseDailyReportForm({ siteId, reportDate, summary });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    if (!sites.some((site) => site.id === parsed.value.siteId)) {
      setFieldErrors({ "report-site": "Şantiye seçin." });
      focusFirst({ "report-site": "Şantiye seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      const result = await saveDailyReport(parsed.value, profile.id);
      navigate(listPath, {
        replace: true,
        state: {
          notice:
            result === "updated" ? "Faaliyet raporu güncellendi." : "Faaliyet raporu kaydedildi.",
        },
      });
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Faaliyet raporu kaydedilemedi.");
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
        <PageHeader icon="clipboard" back={listPath} title="Faaliyet raporu" />
        <EmptyState
          title={profile.role === "admin" ? "Henüz şantiye yok." : "Bağlı şantiye yok."}
          description={
            profile.role === "admin"
              ? "Rapor için önce şantiye ekleyin."
              : "Raporu, adminin bağladığı şantiyeye yazabilirsiniz."
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="clipboard" back={listPath} title="Faaliyet raporu" />
      {formError ? (
        <Alert>{formError}</Alert>
      ) : null}
      <FormLayout
        icon="clipboard"
        tips={[
          "Her şantiye için günde bir rapor tutulur.",
          "Aynı güne yeniden yazarsanız önceki özet değişir.",
          "Yapılan işi, çalışan sayısını ve aksayan konuyu yazın.",
        ]}
      >
        <form noValidate className="form-grid" onSubmit={onSubmit}>
          <ChoiceField
            id="report-site"
            label="Şantiye"
            required
            value={siteId}
            error={fieldErrors["report-site"]}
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
            id="report-date"
            label="Tarih"
            type="date"
            required
            value={reportDate}
            error={fieldErrors["report-date"]}
            onChange={(event) => setReportDate(event.target.value)}
          />
          <TextArea
            id="report-summary"
            label="Özet"
            required
            maxLength={4000}
            value={summary}
            error={fieldErrors["report-summary"]}
            onChange={(event) => setSummary(event.target.value)}
          />
          <p className="text-helper text-muted">
            Aynı şantiye ve tarih için kayıt varsa bu özet onun yerine yazılır.
          </p>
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
