import { userError } from "../../lib/db-error.ts";
import { formatTrDate } from "../../lib/format.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isIsoDate, isUuid } from "../../lib/input.ts";
import { pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { SiteRow, SiteStatus } from "../../types/database.ts";

export const SITE_STATUS_LABEL: Record<SiteStatus, string> = {
  planli: "Planlı",
  devam: "Devam ediyor",
  tamamlandi: "Tamamlandı",
};

const SITE_STATUSES: readonly SiteStatus[] = ["planli", "devam", "tamamlandi"];

export type SiteChoice = {
  id: string;
  name: string;
};

export type SiteInput = {
  name: string;
  location: string;
  status: SiteStatus;
  start_date: string | null;
  description: string;
};

function isSiteStatus(value: string): value is SiteStatus {
  return SITE_STATUSES.includes(value as SiteStatus);
}

export function parseSiteForm(input: {
  name: string;
  location: string;
  status: string;
  startDate: string;
  description: string;
}): ParseResult<SiteInput> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const location = input.location.trim();
  const description = input.description.trim();
  if (name.length < 1) {
    errors["site-name"] = "Şantiye adı zorunludur.";
  } else if (name.length > 160) {
    errors["site-name"] = "Şantiye adı en fazla 160 karakter olabilir.";
  }
  if (!isSiteStatus(input.status)) {
    errors["site-status"] = "Durum seçin.";
  }
  if (location.length > 160) {
    errors["site-location"] = "Konum en fazla 160 karakter olabilir.";
  }
  let startDate: string | null = null;
  if (input.startDate !== "") {
    if (!isIsoDate(input.startDate)) {
      errors["site-start"] = "Başlangıç tarihi geçerli değil.";
    } else {
      startDate = input.startDate;
    }
  }
  if (description.length > 2000) {
    errors["site-description"] = "Açıklama en fazla 2000 karakter olabilir.";
  }
  if (Object.keys(errors).length > 0 || !isSiteStatus(input.status)) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      name,
      location,
      status: input.status,
      start_date: startDate,
      description,
    },
  };
}

export function formatSiteDate(value: string | null): string {
  return formatTrDate(value);
}

export async function countSites(): Promise<number> {
  const { count, error } = await supabase
    .from("sites")
    .select("id", { count: "exact", head: true });
  if (error) {
    throw userError(error, "Özet alınamadı.");
  }
  return count ?? 0;
}

export async function listSites(page: number): Promise<{ rows: SiteRow[]; hasMore: boolean }> {
  const { from, to } = pageRange(page);
  const { data, error } = await supabase
    .from("sites")
    .select("id, name, location, status, start_date, description, created_at")
    .order("name", { ascending: true })
    .range(from, to);
  if (error) {
    throw userError(error, "Şantiyeler alınamadı.");
  }
  return takePage(data ?? []);
}

export async function listSiteChoices(): Promise<{ rows: SiteChoice[]; hasMore: boolean }> {
  const { from, to } = pageRange(0);
  const { data, error } = await supabase
    .from("sites")
    .select("id, name")
    .order("name", { ascending: true })
    .range(from, to);
  if (error) {
    throw userError(error, "Şantiyeler alınamadı.");
  }
  return takePage(data ?? []);
}

export async function readSite(id: string): Promise<SiteRow | null> {
  if (!isUuid(id)) {
    return null;
  }
  const { data, error } = await supabase
    .from("sites")
    .select("id, name, location, status, start_date, description, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw userError(error, "Kayıt bulunamadı.");
  }
  return data;
}

export async function saveSite(id: string | null, input: SiteInput): Promise<void> {
  if (id === null) {
    const { error } = await supabase.from("sites").insert(input);
    if (error) {
      throw userError(error, "Şantiye kaydedilemedi.");
    }
    return;
  }
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("sites")
    .update(input)
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Şantiye kaydedilemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}
