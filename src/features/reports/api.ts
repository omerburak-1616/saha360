import { userError } from "../../lib/db-error.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isIsoDate, isUuid } from "../../lib/input.ts";
import { pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { UserRole } from "../../types/database.ts";

export type DailyReportInput = {
  siteId: string;
  reportDate: string;
  summary: string;
};

export type DailyReportListRow = {
  id: string;
  siteId: string;
  siteName: string;
  reportDate: string;
  summary: string;
};

export function reportsPath(role: UserRole): string {
  if (role === "admin") {
    return "/admin/faaliyet";
  }
  if (role === "santiye_sefi") {
    return "/sef/faaliyet";
  }
  return "/calisan/faaliyet";
}

export function todayIsoDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function parseDailyReportForm(input: {
  siteId: string;
  reportDate: string;
  summary: string;
}): ParseResult<DailyReportInput> {
  const errors: Record<string, string> = {};
  const summary = input.summary.trim();
  if (!isUuid(input.siteId)) {
    errors["report-site"] = "Şantiye seçin.";
  }
  if (!isIsoDate(input.reportDate)) {
    errors["report-date"] = "Tarih geçerli değil.";
  }
  if (summary.length < 1) {
    errors["report-summary"] = "Özet zorunludur.";
  } else if (summary.length > 4000) {
    errors["report-summary"] = "Özet en fazla 4000 karakter olabilir.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      siteId: input.siteId,
      reportDate: input.reportDate,
      summary,
    },
  };
}

export async function listDailyReports(
  siteId: string | null,
  page: number,
): Promise<{ rows: DailyReportListRow[]; hasMore: boolean }> {
  if (siteId !== null && !isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(page);
  let query = supabase
    .from("daily_reports")
    .select("id, site_id, report_date, summary")
    .order("report_date", { ascending: false });
  if (siteId) {
    query = query.eq("site_id", siteId);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Faaliyet raporları alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const siteIds = [...new Set(pageResult.rows.map((row) => row.site_id))];
  const names = new Map<string, string>();
  if (siteIds.length > 0) {
    const { data: sites, error: siteError } = await supabase
      .from("sites")
      .select("id, name")
      .in("id", siteIds);
    if (siteError) {
      throw userError(siteError, "Faaliyet raporları alınamadı.");
    }
    for (const site of sites ?? []) {
      names.set(site.id, site.name);
    }
  }
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.map((row) => ({
      id: row.id,
      siteId: row.site_id,
      siteName: names.get(row.site_id) ?? "—",
      reportDate: row.report_date,
      summary: row.summary,
    })),
  };
}

export async function hasDailyReport(siteId: string, reportDate: string): Promise<boolean> {
  if (!isUuid(siteId) || !isIsoDate(reportDate)) {
    return false;
  }
  const { count, error } = await supabase
    .from("daily_reports")
    .select("id", { count: "exact", head: true })
    .eq("site_id", siteId)
    .eq("report_date", reportDate);
  if (error) {
    throw userError(error, "Faaliyet raporları alınamadı.");
  }
  return (count ?? 0) > 0;
}

async function findDailyReportId(siteId: string, reportDate: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("daily_reports")
    .select("id")
    .eq("site_id", siteId)
    .eq("report_date", reportDate)
    .maybeSingle();
  if (error) {
    throw userError(error, "Faaliyet raporu kaydedilemedi.");
  }
  return data?.id ?? null;
}

export async function readDailyReportSummary(
  siteId: string,
  reportDate: string,
): Promise<string | null> {
  if (!isUuid(siteId) || !isIsoDate(reportDate)) {
    return null;
  }
  const { data, error } = await supabase
    .from("daily_reports")
    .select("summary")
    .eq("site_id", siteId)
    .eq("report_date", reportDate)
    .maybeSingle();
  if (error) {
    throw userError(error, "Faaliyet raporu alınamadı.");
  }
  return data?.summary ?? null;
}

export async function saveDailyReport(
  input: DailyReportInput,
  createdBy: string,
): Promise<"created" | "updated"> {
  if (!isUuid(createdBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const existingId = await findDailyReportId(input.siteId, input.reportDate);
  if (existingId) {
    await updateDailyReport(existingId, input.summary);
    return "updated";
  }
  const { error } = await supabase.from("daily_reports").insert({
    site_id: input.siteId,
    report_date: input.reportDate,
    summary: input.summary,
    created_by: createdBy,
  });
  if (error?.code === "23505") {
    const racedId = await findDailyReportId(input.siteId, input.reportDate);
    if (!racedId) {
      throw new Error("Faaliyet raporu kaydedilemedi.");
    }
    await updateDailyReport(racedId, input.summary);
    return "updated";
  }
  if (error) {
    throw userError(error, "Faaliyet raporu kaydedilemedi.");
  }
  return "created";
}

async function updateDailyReport(id: string, summary: string): Promise<void> {
  const { data, error } = await supabase
    .from("daily_reports")
    .update({ summary })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Faaliyet raporu kaydedilemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function deleteDailyReport(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("daily_reports")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Faaliyet raporu silinemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}
