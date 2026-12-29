import { userError } from "../../lib/db-error.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isUuid } from "../../lib/input.ts";
import { pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { UserRole } from "../../types/database.ts";

export type AnnouncementInput = {
  siteId: string;
  title: string;
  body: string;
};

export type AnnouncementListRow = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  siteName: string;
};

export type AnnouncementRecord = {
  id: string;
  siteId: string;
  title: string;
  body: string;
};

export function announcementsPath(role: UserRole): string {
  if (role === "admin") {
    return "/admin/duyurular";
  }
  if (role === "santiye_sefi") {
    return "/sef/duyurular";
  }
  return "/calisan/duyurular";
}

export function parseAnnouncementForm(input: {
  siteId: string;
  title: string;
  body: string;
}): ParseResult<AnnouncementInput> {
  const errors: Record<string, string> = {};
  const title = input.title.trim();
  const body = input.body.trim();
  if (!isUuid(input.siteId)) {
    errors["announcement-site"] = "Şantiye seçin.";
  }
  if (title.length < 1) {
    errors["announcement-title"] = "Başlık zorunludur.";
  } else if (title.length > 160) {
    errors["announcement-title"] = "Başlık en fazla 160 karakter olabilir.";
  }
  if (body.length < 1) {
    errors["announcement-body"] = "Duyuru metni zorunludur.";
  } else if (body.length > 4000) {
    errors["announcement-body"] = "Duyuru metni en fazla 4000 karakter olabilir.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { siteId: input.siteId, title, body },
  };
}

export async function countAnnouncements(): Promise<number> {
  const { count, error } = await supabase
    .from("announcements")
    .select("id", { count: "exact", head: true });
  if (error) {
    throw userError(error, "Özet alınamadı.");
  }
  return count ?? 0;
}

export async function listAnnouncements(
  siteId: string | null,
  page: number,
): Promise<{ rows: AnnouncementListRow[]; hasMore: boolean }> {
  if (siteId !== null && !isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(page);
  let query = supabase
    .from("announcements")
    .select("id, site_id, title, body, created_at")
    .order("created_at", { ascending: false });
  if (siteId) {
    query = query.eq("site_id", siteId);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Duyurular alınamadı.");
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
      throw userError(siteError, "Duyurular alınamadı.");
    }
    for (const site of sites ?? []) {
      names.set(site.id, site.name);
    }
  }
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      createdAt: row.created_at,
      siteName: names.get(row.site_id) ?? "—",
    })),
  };
}

export async function readAnnouncement(id: string): Promise<AnnouncementRecord | null> {
  if (!isUuid(id)) {
    return null;
  }
  const { data, error } = await supabase
    .from("announcements")
    .select("id, site_id, title, body")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw userError(error, "Kayıt bulunamadı.");
  }
  if (!data) {
    return null;
  }
  return {
    id: data.id,
    siteId: data.site_id,
    title: data.title,
    body: data.body,
  };
}

export async function createAnnouncement(
  input: AnnouncementInput,
  createdBy: string,
): Promise<void> {
  if (!isUuid(createdBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { error } = await supabase.from("announcements").insert({
    site_id: input.siteId,
    title: input.title,
    body: input.body,
    created_by: createdBy,
  });
  if (error) {
    throw userError(error, "Duyuru kaydedilemedi.");
  }
}

export async function updateAnnouncement(id: string, input: AnnouncementInput): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("announcements")
    .update({
      title: input.title,
      body: input.body,
    })
    .eq("id", id)
    .eq("site_id", input.siteId)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Duyuru kaydedilemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Duyuru silinemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}
