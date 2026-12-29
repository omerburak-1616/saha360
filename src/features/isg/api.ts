import { userError } from "../../lib/db-error.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isIsoDate, isUuid } from "../../lib/input.ts";
import { istanbulToday } from "../../lib/format.ts";
import { CHOICE_SIZE, pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type {
  IsgActionStatus,
  IsgChecklistStatus,
  IsgIncidentKind,
  IsgLevel,
  IsgWatchStatus,
  UserRole,
} from "../../types/database.ts";

const CHECKLIST_STATUSES: readonly IsgChecklistStatus[] = ["acik", "tamamlandi"];
const WATCH_STATUSES: readonly IsgWatchStatus[] = ["acik", "inceleniyor", "kapatildi"];
const LEVELS: readonly IsgLevel[] = ["dusuk", "orta", "yuksek"];
const INCIDENT_KINDS: readonly IsgIncidentKind[] = ["kaza", "ramak_kala"];
const ACTION_STATUSES: readonly IsgActionStatus[] = ["bekliyor", "devam", "tamamlandi"];

export const CHECKLIST_STATUS_LABEL: Record<IsgChecklistStatus, string> = {
  acik: "Açık",
  tamamlandi: "Tamamlandı",
};

export const WATCH_STATUS_LABEL: Record<IsgWatchStatus, string> = {
  acik: "Açık",
  inceleniyor: "İnceleniyor",
  kapatildi: "Kapatıldı",
};

export const LEVEL_LABEL: Record<IsgLevel, string> = {
  dusuk: "Düşük",
  orta: "Orta",
  yuksek: "Yüksek",
};

export const INCIDENT_KIND_LABEL: Record<IsgIncidentKind, string> = {
  kaza: "Kaza",
  ramak_kala: "Ramak kala",
};

export const ACTION_STATUS_LABEL: Record<IsgActionStatus, string> = {
  bekliyor: "Bekliyor",
  devam: "Devam ediyor",
  tamamlandi: "Tamamlandı",
};

export type IsgPaths = {
  checklists: string;
  checklistNew: string;
  hazards: string;
  hazardNew: string;
  incidents: string;
  incidentNew: string;
  actions: string;
  actionNew: string;
};

export type AssigneeChoice = {
  id: string;
  fullName: string;
};

export type SourceChoice = {
  id: string;
  title: string;
};

export type ChecklistItemView = {
  id: string;
  label: string;
  isDone: boolean;
};

export type ChecklistListRow = {
  id: string;
  siteId: string;
  siteName: string;
  title: string;
  status: IsgChecklistStatus;
  items: ChecklistItemView[];
};

export type HazardListRow = {
  id: string;
  siteId: string;
  siteName: string;
  title: string;
  description: string;
  place: string;
  level: IsgLevel;
  status: IsgWatchStatus;
  createdAt: string;
};

export type IncidentListRow = {
  id: string;
  siteId: string;
  siteName: string;
  kind: IsgIncidentKind;
  title: string;
  description: string;
  happenedOn: string;
  status: IsgWatchStatus;
};

export type ActionListRow = {
  id: string;
  siteId: string;
  siteName: string;
  title: string;
  assigneeId: string;
  assigneeName: string;
  sourceLabel: string;
  dueDate: string | null;
  status: IsgActionStatus;
};

export type ChecklistInput = {
  siteId: string;
  title: string;
  items: string[];
};

export type HazardInput = {
  siteId: string;
  title: string;
  description: string;
  place: string;
  level: IsgLevel;
};

export type IncidentInput = {
  siteId: string;
  kind: IsgIncidentKind;
  title: string;
  description: string;
  happenedOn: string;
};

export type ActionInput = {
  siteId: string;
  source: "hazard" | "incident";
  sourceId: string;
  title: string;
  assigneeId: string;
  dueDate: string | null;
};

export function isgPath(role: UserRole): IsgPaths {
  const root =
    role === "admin" ? "/admin/isg" : role === "santiye_sefi" ? "/sef/isg" : "/calisan/isg";
  return {
    checklists: `${root}/kontrol`,
    checklistNew: `${root}/kontrol/yeni`,
    hazards: `${root}/tehlike`,
    hazardNew: `${root}/tehlike/yeni`,
    incidents: `${root}/olay`,
    incidentNew: `${root}/olay/yeni`,
    actions: `${root}/duzeltici`,
    actionNew: `${root}/duzeltici/yeni`,
  };
}

export function canManageIsg(role: UserRole): boolean {
  return role === "admin" || role === "santiye_sefi";
}

function fail(error: { code?: string; message?: string } | null, fallback: string): void {
  if (error) {
    throw userError(error, fallback);
  }
}

function requireSite(siteId: string | null): void {
  if (siteId !== null && !isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
}

function textError(value: string, id: string, label: string, max: number, errors: Record<string, string>): string {
  const trimmed = value.trim();
  if (trimmed.length < 1) {
    errors[id] = `${label} zorunludur.`;
  } else if (trimmed.length > max) {
    errors[id] = `${label} en fazla ${max} karakter olabilir.`;
  }
  return trimmed;
}

export function parseChecklistForm(input: {
  siteId: string;
  title: string;
  items: readonly string[];
}): ParseResult<ChecklistInput> {
  const errors: Record<string, string> = {};
  const title = textError(input.title, "checklist-title", "Başlık", 160, errors);
  if (!isUuid(input.siteId)) {
    errors["checklist-site"] = "Şantiye seçin.";
  }
  if (input.items.length < 1 || input.items.length > 30) {
    errors["checklist-item-0"] = "En az bir madde yazın.";
  }
  const items = input.items.map((item, index) =>
    textError(item, `checklist-item-${index}`, "Madde", 200, errors),
  );
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, value: { siteId: input.siteId, title, items } };
}

export function parseHazardForm(input: {
  siteId: string;
  title: string;
  description: string;
  place: string;
  level: string;
}): ParseResult<HazardInput> {
  const errors: Record<string, string> = {};
  const title = textError(input.title, "hazard-title", "Başlık", 160, errors);
  const description = textError(input.description, "hazard-description", "Açıklama", 2000, errors);
  const place = textError(input.place, "hazard-place", "Yer", 160, errors);
  if (!isUuid(input.siteId)) {
    errors["hazard-site"] = "Şantiye seçin.";
  }
  if (!LEVELS.includes(input.level as IsgLevel)) {
    errors["hazard-level"] = "Düzey seçin.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      siteId: input.siteId,
      title,
      description,
      place,
      level: input.level as IsgLevel,
    },
  };
}

export function parseIncidentForm(input: {
  siteId: string;
  kind: string;
  title: string;
  description: string;
  happenedOn: string;
}): ParseResult<IncidentInput> {
  const errors: Record<string, string> = {};
  const title = textError(input.title, "incident-title", "Başlık", 160, errors);
  const description = textError(input.description, "incident-description", "Açıklama", 2000, errors);
  if (!isUuid(input.siteId)) {
    errors["incident-site"] = "Şantiye seçin.";
  }
  if (!INCIDENT_KINDS.includes(input.kind as IsgIncidentKind)) {
    errors["incident-kind"] = "Tür seçin.";
  }
  if (!isIsoDate(input.happenedOn)) {
    errors["incident-date"] = "Olay tarihi zorunludur.";
  } else if (input.happenedOn > istanbulToday()) {
    errors["incident-date"] = "Olay tarihi bugünden sonra olamaz.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      siteId: input.siteId,
      kind: input.kind as IsgIncidentKind,
      title,
      description,
      happenedOn: input.happenedOn,
    },
  };
}

export function parseActionForm(input: {
  siteId: string;
  source: string;
  sourceId: string;
  title: string;
  assigneeId: string;
  dueDate: string;
}): ParseResult<ActionInput> {
  const errors: Record<string, string> = {};
  const title = textError(input.title, "action-title", "Başlık", 160, errors);
  if (!isUuid(input.siteId)) {
    errors["action-site"] = "Şantiye seçin.";
  }
  if (input.source !== "hazard" && input.source !== "incident") {
    errors["action-source"] = "Kayıt türü seçin.";
  }
  if (!isUuid(input.sourceId)) {
    errors["action-record"] = "Kayıt seçin.";
  }
  if (!isUuid(input.assigneeId)) {
    errors["action-assignee"] = "Atanan kişiyi seçin.";
  }
  const due = input.dueDate.trim();
  if (due !== "" && !isIsoDate(due)) {
    errors["action-due"] = "Son tarih geçerli bir gün olmalıdır.";
  }
  if (Object.keys(errors).length > 0 || (input.source !== "hazard" && input.source !== "incident")) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      siteId: input.siteId,
      source: input.source,
      sourceId: input.sourceId,
      title,
      assigneeId: input.assigneeId,
      dueDate: due === "" ? null : due,
    },
  };
}

async function siteNames(ids: readonly string[]): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (ids.length === 0) {
    return names;
  }
  const { data, error } = await supabase.from("sites").select("id, name").in("id", [...ids]);
  fail(error, "Kayıtlar alınamadı.");
  for (const site of data ?? []) {
    names.set(site.id, site.name);
  }
  return names;
}

async function profileNames(ids: readonly string[]): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (ids.length === 0) {
    return names;
  }
  const { data, error } = await supabase
    .from("member_display_names")
    .select("id, full_name")
    .in("id", [...ids]);
  fail(error, "Kayıtlar alınamadı.");
  for (const profile of data ?? []) {
    names.set(profile.id, profile.full_name);
  }
  return names;
}

export async function listIsgAssignees(
  siteId: string,
): Promise<{ rows: AssigneeChoice[]; hasMore: boolean }> {
  if (!isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(0, CHOICE_SIZE);
  const { data, error } = await supabase
    .from("site_members")
    .select("user_id")
    .eq("site_id", siteId)
    .order("created_at", { ascending: true })
    .range(from, to);
  fail(error, "Üyeler alınamadı.");
  const pageResult = takePage(data ?? [], CHOICE_SIZE);
  const ids = pageResult.rows.map((row) => row.user_id);
  if (ids.length === 0) {
    return { rows: [], hasMore: false };
  }
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .in("id", ids)
    .eq("is_active", true)
    .in("role", ["santiye_sefi", "calisan"]);
  fail(profileError, "Üyeler alınamadı.");
  const byId = new Map((profiles ?? []).map((row) => [row.id, row.full_name]));
  return {
    hasMore: pageResult.hasMore,
    rows: ids.flatMap((id) => {
      const fullName = byId.get(id);
      if (!fullName) {
        return [];
      }
      return [{ id, fullName }];
    }),
  };
}

export async function listHazardOptions(
  siteId: string,
): Promise<{ rows: SourceChoice[]; hasMore: boolean }> {
  if (!isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(0, CHOICE_SIZE);
  const { data, error } = await supabase
    .from("isg_hazards")
    .select("id, title, site_id")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .range(from, to);
  fail(error, "Tehlikeler alınamadı.");
  const pageResult = takePage(data ?? [], CHOICE_SIZE);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.map((row) => ({ id: row.id, title: row.title })),
  };
}

export async function listIncidentOptions(
  siteId: string,
): Promise<{ rows: SourceChoice[]; hasMore: boolean }> {
  if (!isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(0, CHOICE_SIZE);
  const { data, error } = await supabase
    .from("isg_incidents")
    .select("id, title, site_id")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .range(from, to);
  fail(error, "Olaylar alınamadı.");
  const pageResult = takePage(data ?? [], CHOICE_SIZE);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.map((row) => ({ id: row.id, title: row.title })),
  };
}

export async function listChecklists(input: {
  siteId: string | null;
  status: IsgChecklistStatus | null;
  page: number;
}): Promise<{ rows: ChecklistListRow[]; hasMore: boolean }> {
  requireSite(input.siteId);
  if (input.status && !CHECKLIST_STATUSES.includes(input.status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("isg_checklists")
    .select("id, site_id, title, status")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.status) {
    query = query.eq("status", input.status);
  }
  const { data, error } = await query.range(from, to);
  fail(error, "Kontrol listeleri alınamadı.");
  const pageResult = takePage(data ?? []);
  const listIds = pageResult.rows.map((row) => row.id);
  const siteIds = [...new Set(pageResult.rows.map((row) => row.site_id))];
  const itemsByList = new Map<string, ChecklistItemView[]>();
  if (listIds.length > 0 && siteIds.length > 0) {
    let itemQuery = supabase
      .from("isg_checklist_items")
      .select("id, checklist_id, label, is_done, sort_order, site_id")
      .in("checklist_id", listIds)
      .in("site_id", siteIds)
      .order("sort_order", { ascending: true });
    if (input.siteId) {
      itemQuery = itemQuery.eq("site_id", input.siteId);
    }
    const { data: items, error: itemError } = await itemQuery;
    fail(itemError, "Kontrol listeleri alınamadı.");
    for (const item of items ?? []) {
      const bucket = itemsByList.get(item.checklist_id) ?? [];
      bucket.push({ id: item.id, label: item.label, isDone: item.is_done });
      itemsByList.set(item.checklist_id, bucket);
    }
  }
  const names = await siteNames(siteIds);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!CHECKLIST_STATUSES.includes(row.status)) {
        return [];
      }
      return [
        {
          id: row.id,
          siteId: row.site_id,
          siteName: names.get(row.site_id) ?? "—",
          title: row.title,
          status: row.status,
          items: itemsByList.get(row.id) ?? [],
        },
      ];
    }),
  };
}

export type ChecklistRecord = {
  id: string;
  siteId: string;
  title: string;
  items: ChecklistItemView[];
};

export async function readChecklist(id: string): Promise<ChecklistRecord | null> {
  if (!isUuid(id)) {
    return null;
  }
  const { data, error } = await supabase
    .from("isg_checklists")
    .select("id, site_id, title")
    .eq("id", id)
    .maybeSingle();
  fail(error, "Kayıt bulunamadı.");
  if (!data) {
    return null;
  }
  const { data: items, error: itemError } = await supabase
    .from("isg_checklist_items")
    .select("id, label, is_done, sort_order")
    .eq("checklist_id", data.id)
    .eq("site_id", data.site_id)
    .order("sort_order", { ascending: true });
  fail(itemError, "Kayıt bulunamadı.");
  return {
    id: data.id,
    siteId: data.site_id,
    title: data.title,
    items: (items ?? []).map((item) => ({
      id: item.id,
      label: item.label,
      isDone: item.is_done,
    })),
  };
}

export async function updateChecklist(
  id: string,
  siteId: string,
  title: string,
  items: readonly { id: string; label: string }[],
): Promise<void> {
  if (!isUuid(id) || !isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("isg_checklists")
    .update({ title })
    .eq("id", id)
    .eq("site_id", siteId)
    .select("id")
    .maybeSingle();
  fail(error, "Kontrol listesi kaydedilemedi.");
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
  for (const item of items) {
    if (!isUuid(item.id)) {
      throw new Error("Kayıt bulunamadı.");
    }
    const { data: updated, error: itemError } = await supabase
      .from("isg_checklist_items")
      .update({ label: item.label })
      .eq("id", item.id)
      .eq("checklist_id", id)
      .eq("site_id", siteId)
      .select("id")
      .maybeSingle();
    fail(itemError, "Kontrol listesi kaydedilemedi.");
    if (!updated) {
      throw new Error("Kayıt bulunamadı.");
    }
  }
}

export async function deleteChecklist(id: string, siteId: string): Promise<void> {
  if (!isUuid(id) || !isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { count, error: countError } = await supabase
    .from("isg_checklist_items")
    .select("id", { count: "exact", head: true })
    .eq("checklist_id", id)
    .eq("site_id", siteId)
    .eq("is_done", true);
  fail(countError, "Kontrol listesi silinemedi.");
  if ((count ?? 0) > 0) {
    throw new Error("Tamamlanan madde olduğu için liste silinemez.");
  }
  const { data, error } = await supabase
    .from("isg_checklists")
    .delete()
    .eq("id", id)
    .eq("site_id", siteId)
    .select("id")
    .maybeSingle();
  fail(error, "Kontrol listesi silinemedi.");
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function createChecklist(input: ChecklistInput, createdBy: string): Promise<void> {
  if (!isUuid(createdBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("isg_checklists")
    .insert({
      site_id: input.siteId,
      title: input.title,
      status: "acik",
      created_by: createdBy,
    })
    .select("id, site_id")
    .single();
  fail(error, "Kontrol listesi kaydedilemedi.");
  if (!data) {
    throw new Error("Kontrol listesi kaydedilemedi.");
  }
  const { error: itemError } = await supabase.from("isg_checklist_items").insert(
    input.items.map((label, index) => ({
      site_id: input.siteId,
      checklist_id: data.id,
      label,
      sort_order: index + 1,
      is_done: false,
      done_by: null,
    })),
  );
  if (itemError) {
    await supabase.from("isg_checklists").delete().eq("id", data.id).eq("site_id", data.site_id);
    throw userError(itemError, "Kontrol listesi kaydedilemedi.");
  }
}

export async function completeChecklistItem(
  itemId: string,
  siteId: string,
  userId: string,
): Promise<void> {
  if (!isUuid(itemId) || !isUuid(siteId) || !isUuid(userId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("isg_checklist_items")
    .update({ is_done: true, done_by: userId })
    .eq("id", itemId)
    .eq("site_id", siteId)
    .eq("is_done", false)
    .select("id")
    .maybeSingle();
  fail(error, "Madde güncellenemedi.");
  if (!data) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
}

export async function updateChecklistStatus(
  checklistId: string,
  siteId: string,
  status: IsgChecklistStatus,
): Promise<void> {
  if (!isUuid(checklistId) || !isUuid(siteId) || !CHECKLIST_STATUSES.includes(status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("isg_checklists")
    .update({ status })
    .eq("id", checklistId)
    .eq("site_id", siteId)
    .select("id")
    .maybeSingle();
  fail(error, "Kontrol listesi güncellenemedi.");
  if (!data) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
}

export async function listHazards(input: {
  siteId: string | null;
  status: IsgWatchStatus | null;
  page: number;
}): Promise<{ rows: HazardListRow[]; hasMore: boolean }> {
  requireSite(input.siteId);
  if (input.status && !WATCH_STATUSES.includes(input.status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("isg_hazards")
    .select("id, site_id, title, description, place, level, status, created_at")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.status) {
    query = query.eq("status", input.status);
  }
  const { data, error } = await query.range(from, to);
  fail(error, "Tehlikeler alınamadı.");
  const pageResult = takePage(data ?? []);
  const names = await siteNames([...new Set(pageResult.rows.map((row) => row.site_id))]);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!LEVELS.includes(row.level) || !WATCH_STATUSES.includes(row.status)) {
        return [];
      }
      return [
        {
          id: row.id,
          siteId: row.site_id,
          siteName: names.get(row.site_id) ?? "—",
          title: row.title,
          description: row.description,
          place: row.place,
          level: row.level,
          status: row.status,
          createdAt: row.created_at,
        },
      ];
    }),
  };
}

export async function createHazard(input: HazardInput, reportedBy: string): Promise<void> {
  if (!isUuid(reportedBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { error } = await supabase.from("isg_hazards").insert({
    site_id: input.siteId,
    title: input.title,
    description: input.description,
    place: input.place,
    level: input.level,
    status: "acik",
    reported_by: reportedBy,
  });
  fail(error, "Tehlike kaydedilemedi.");
}

export async function updateHazardStatus(
  hazardId: string,
  siteId: string,
  status: IsgWatchStatus,
): Promise<void> {
  if (!isUuid(hazardId) || !isUuid(siteId) || !WATCH_STATUSES.includes(status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("isg_hazards")
    .update({ status })
    .eq("id", hazardId)
    .eq("site_id", siteId)
    .select("id")
    .maybeSingle();
  fail(error, "Tehlike durumu güncellenemedi.");
  if (!data) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
}

export async function listIncidents(input: {
  siteId: string | null;
  status: IsgWatchStatus | null;
  page: number;
}): Promise<{ rows: IncidentListRow[]; hasMore: boolean }> {
  requireSite(input.siteId);
  if (input.status && !WATCH_STATUSES.includes(input.status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("isg_incidents")
    .select("id, site_id, kind, title, description, happened_on, status")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.status) {
    query = query.eq("status", input.status);
  }
  const { data, error } = await query.range(from, to);
  fail(error, "Olaylar alınamadı.");
  const pageResult = takePage(data ?? []);
  const names = await siteNames([...new Set(pageResult.rows.map((row) => row.site_id))]);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!INCIDENT_KINDS.includes(row.kind) || !WATCH_STATUSES.includes(row.status)) {
        return [];
      }
      return [
        {
          id: row.id,
          siteId: row.site_id,
          siteName: names.get(row.site_id) ?? "—",
          kind: row.kind,
          title: row.title,
          description: row.description,
          happenedOn: row.happened_on,
          status: row.status,
        },
      ];
    }),
  };
}

export async function createIncident(input: IncidentInput, reportedBy: string): Promise<void> {
  if (!isUuid(reportedBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { error } = await supabase.from("isg_incidents").insert({
    site_id: input.siteId,
    kind: input.kind,
    title: input.title,
    description: input.description,
    happened_on: input.happenedOn,
    status: "acik",
    reported_by: reportedBy,
  });
  fail(error, "Olay kaydedilemedi.");
}

export async function updateIncidentStatus(
  incidentId: string,
  siteId: string,
  status: IsgWatchStatus,
): Promise<void> {
  if (!isUuid(incidentId) || !isUuid(siteId) || !WATCH_STATUSES.includes(status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("isg_incidents")
    .update({ status })
    .eq("id", incidentId)
    .eq("site_id", siteId)
    .select("id")
    .maybeSingle();
  fail(error, "Olay durumu güncellenemedi.");
  if (!data) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
}

export async function listActions(input: {
  siteId: string | null;
  status: IsgActionStatus | null;
  page: number;
  assigneeId?: string | null;
}): Promise<{ rows: ActionListRow[]; hasMore: boolean }> {
  requireSite(input.siteId);
  if (input.status && !ACTION_STATUSES.includes(input.status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (input.assigneeId && !isUuid(input.assigneeId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("isg_actions")
    .select("id, site_id, hazard_id, incident_id, title, assignee_id, status, due_date")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.status) {
    query = query.eq("status", input.status);
  }
  if (input.assigneeId) {
    query = query.eq("assignee_id", input.assigneeId);
  }
  const { data, error } = await query.range(from, to);
  fail(error, "Düzeltici işler alınamadı.");
  const pageResult = takePage(data ?? []);
  const siteIds = [...new Set(pageResult.rows.map((row) => row.site_id))];
  const hazardIds = pageResult.rows.flatMap((row) => (row.hazard_id ? [row.hazard_id] : []));
  const incidentIds = pageResult.rows.flatMap((row) => (row.incident_id ? [row.incident_id] : []));
  const sourceLabels = new Map<string, string>();
  if (hazardIds.length > 0 && siteIds.length > 0) {
    let hazardQuery = supabase
      .from("isg_hazards")
      .select("id, title, site_id")
      .in("id", hazardIds)
      .in("site_id", siteIds);
    if (input.siteId) {
      hazardQuery = hazardQuery.eq("site_id", input.siteId);
    }
    const { data: hazards, error: hazardError } = await hazardQuery;
    fail(hazardError, "Düzeltici işler alınamadı.");
    for (const hazard of hazards ?? []) {
      sourceLabels.set(hazard.id, `Tehlike: ${hazard.title}`);
    }
  }
  if (incidentIds.length > 0 && siteIds.length > 0) {
    let incidentQuery = supabase
      .from("isg_incidents")
      .select("id, title, kind, site_id")
      .in("id", incidentIds)
      .in("site_id", siteIds);
    if (input.siteId) {
      incidentQuery = incidentQuery.eq("site_id", input.siteId);
    }
    const { data: incidents, error: incidentError } = await incidentQuery;
    fail(incidentError, "Düzeltici işler alınamadı.");
    for (const incident of incidents ?? []) {
      const kind = INCIDENT_KINDS.includes(incident.kind)
        ? INCIDENT_KIND_LABEL[incident.kind]
        : "Olay";
      sourceLabels.set(incident.id, `${kind}: ${incident.title}`);
    }
  }
  const names = await siteNames(siteIds);
  const people = await profileNames([...new Set(pageResult.rows.map((row) => row.assignee_id))]);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!ACTION_STATUSES.includes(row.status)) {
        return [];
      }
      const sourceId = row.hazard_id ?? row.incident_id;
      return [
        {
          id: row.id,
          siteId: row.site_id,
          siteName: names.get(row.site_id) ?? "—",
          title: row.title,
          assigneeId: row.assignee_id,
          assigneeName: people.get(row.assignee_id) ?? "—",
          sourceLabel: sourceId ? (sourceLabels.get(sourceId) ?? "—") : "—",
          dueDate: row.due_date,
          status: row.status,
        },
      ];
    }),
  };
}

export async function createAction(input: ActionInput, createdBy: string): Promise<void> {
  if (!isUuid(createdBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data: member, error: memberError } = await supabase
    .from("site_members")
    .select("user_id")
    .eq("site_id", input.siteId)
    .eq("user_id", input.assigneeId)
    .maybeSingle();
  fail(memberError, "Düzeltici iş kaydedilemedi.");
  if (!member) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", input.assigneeId)
    .maybeSingle();
  fail(profileError, "Düzeltici iş kaydedilemedi.");
  if (
    !profile ||
    !profile.is_active ||
    (profile.role !== "calisan" && profile.role !== "santiye_sefi")
  ) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (input.source === "hazard") {
    const { data: parent, error: parentError } = await supabase
      .from("isg_hazards")
      .select("id, site_id")
      .eq("id", input.sourceId)
      .eq("site_id", input.siteId)
      .maybeSingle();
    fail(parentError, "Düzeltici iş kaydedilemedi.");
    if (!parent) {
      throw new Error("Kayıt bulunamadı.");
    }
  } else {
    const { data: parent, error: parentError } = await supabase
      .from("isg_incidents")
      .select("id, site_id")
      .eq("id", input.sourceId)
      .eq("site_id", input.siteId)
      .maybeSingle();
    fail(parentError, "Düzeltici iş kaydedilemedi.");
    if (!parent) {
      throw new Error("Kayıt bulunamadı.");
    }
  }
  const { error } = await supabase.from("isg_actions").insert({
    site_id: input.siteId,
    hazard_id: input.source === "hazard" ? input.sourceId : null,
    incident_id: input.source === "incident" ? input.sourceId : null,
    title: input.title,
    assignee_id: input.assigneeId,
    status: "bekliyor",
    due_date: input.dueDate,
    created_by: createdBy,
  });
  fail(error, "Düzeltici iş kaydedilemedi.");
}

export async function updateActionStatus(
  actionId: string,
  siteId: string,
  status: IsgActionStatus,
  assigneeId: string | null,
): Promise<void> {
  if (!isUuid(actionId) || !isUuid(siteId) || !ACTION_STATUSES.includes(status)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (assigneeId !== null && !isUuid(assigneeId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  let query = supabase
    .from("isg_actions")
    .update({ status })
    .eq("id", actionId)
    .eq("site_id", siteId);
  if (assigneeId) {
    query = query.eq("assignee_id", assigneeId);
  }
  const { data, error } = await query.select("id").maybeSingle();
  fail(error, "Düzeltici iş durumu güncellenemedi.");
  if (!data) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
}
