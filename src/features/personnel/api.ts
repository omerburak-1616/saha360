import { userError } from "../../lib/db-error.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isUuid } from "../../lib/input.ts";
import type { InviteInput } from "../../lib/invite.ts";
import { CHOICE_SIZE, pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { UserRole } from "../../types/database.ts";

export { canInviteRole, parseInviteForm } from "../../lib/invite.ts";
export type { InviteInput };

export const ROLE_LABEL: Record<UserRole, string> = {
  admin: "Admin",
  santiye_sefi: "Şantiye şefi",
  calisan: "Çalışan",
};

const STAFF_ROLES = ["santiye_sefi", "calisan"] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export type PersonnelAccount = {
  id: string;
  fullName: string;
  role: StaffRole;
  isActive: boolean;
};

export type PersonnelRow = PersonnelAccount & {
  sitesLabel: string;
};

export type PersonnelInput = {
  id: string;
  fullName: string;
  role: StaffRole;
  isActive: boolean;
};

function isStaffRole(value: string): value is StaffRole {
  return STAFF_ROLES.includes(value as StaffRole);
}

export function parsePersonnelForm(input: {
  id: string;
  fullName: string;
  role: string;
  isActive: boolean;
  requireId: boolean;
}): ParseResult<PersonnelInput> {
  const errors: Record<string, string> = {};
  const id = input.id.trim();
  const fullName = input.fullName.trim();
  if (input.requireId && !isUuid(id)) {
    errors["person-id"] = "Hesap kimliği, paneldeki kullanıcı kimliği olmalıdır.";
  }
  if (fullName.length < 1) {
    errors["person-name"] = "Ad soyad zorunludur.";
  } else if (fullName.length > 120) {
    errors["person-name"] = "Ad soyad en fazla 120 karakter olabilir.";
  }
  if (!isStaffRole(input.role)) {
    errors["person-role"] = "Rol seçin.";
  }
  if (Object.keys(errors).length > 0 || !isStaffRole(input.role)) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      id,
      fullName,
      role: input.role,
      isActive: input.isActive,
    },
  };
}

export async function countActivePersonnel(): Promise<number> {
  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("is_active", true)
    .in("role", [...STAFF_ROLES]);
  if (error) {
    throw userError(error, "Özet alınamadı.");
  }
  return count ?? 0;
}

export async function listPersonnel(input: {
  siteId: string | null;
  siteName: string | null;
  page: number;
}): Promise<{ rows: PersonnelRow[]; hasMore: boolean }> {
  if (input.siteId) {
    return listSitePersonnel(input.siteId, input.siteName ?? "—", input.page);
  }
  return listAllPersonnel(input.page);
}

async function listAllPersonnel(
  page: number,
): Promise<{ rows: PersonnelRow[]; hasMore: boolean }> {
  const { from, to } = pageRange(page);
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .in("role", [...STAFF_ROLES])
    .order("full_name", { ascending: true })
    .range(from, to);
  if (error) {
    throw userError(error, "Personel listesi alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const ids = pageResult.rows.map((row) => row.id);
  const siteLabels = await labelsForUsers(ids);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!isStaffRole(row.role)) {
        return [];
      }
      return [
        {
          id: row.id,
          fullName: row.full_name,
          role: row.role,
          isActive: row.is_active,
          sitesLabel: siteLabels.get(row.id) ?? "Bağlı değil",
        },
      ];
    }),
  };
}

async function listSitePersonnel(
  siteId: string,
  siteName: string,
  page: number,
): Promise<{ rows: PersonnelRow[]; hasMore: boolean }> {
  if (!isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(page);
  const { data, error } = await supabase
    .from("site_members")
    .select("user_id")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .range(from, to);
  if (error) {
    throw userError(error, "Personel listesi alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const ids = pageResult.rows.map((row) => row.user_id);
  if (ids.length === 0) {
    return { rows: [], hasMore: false };
  }
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .in("id", ids)
    .in("role", [...STAFF_ROLES]);
  if (profileError) {
    throw userError(profileError, "Personel listesi alınamadı.");
  }
  const byId = new Map((profiles ?? []).map((row) => [row.id, row]));
  return {
    hasMore: pageResult.hasMore,
    rows: ids.flatMap((id) => {
      const row = byId.get(id);
      if (!row || !isStaffRole(row.role)) {
        return [];
      }
      return [
        {
          id: row.id,
          fullName: row.full_name,
          role: row.role,
          isActive: row.is_active,
          sitesLabel: siteName,
        },
      ];
    }),
  };
}

async function labelsForUsers(userIds: readonly string[]): Promise<Map<string, string>> {
  const labels = new Map<string, string>();
  if (userIds.length === 0) {
    return labels;
  }
  const { data: links, error } = await supabase
    .from("site_members")
    .select("user_id, site_id")
    .in("user_id", [...userIds]);
  if (error) {
    throw userError(error, "Personel listesi alınamadı.");
  }
  const siteIds = [...new Set((links ?? []).map((link) => link.site_id))];
  if (siteIds.length === 0) {
    return labels;
  }
  const { data: sites, error: siteError } = await supabase
    .from("sites")
    .select("id, name")
    .in("id", siteIds);
  if (siteError) {
    throw userError(siteError, "Personel listesi alınamadı.");
  }
  const names = new Map((sites ?? []).map((site) => [site.id, site.name]));
  const grouped = new Map<string, string[]>();
  for (const link of links ?? []) {
    const name = names.get(link.site_id);
    if (!name) {
      continue;
    }
    const current = grouped.get(link.user_id) ?? [];
    current.push(name);
    grouped.set(link.user_id, current);
  }
  for (const [userId, siteNames] of grouped) {
    siteNames.sort((left, right) => left.localeCompare(right, "tr"));
    labels.set(userId, siteNames.join(", "));
  }
  return labels;
}

export async function readPersonnel(userId: string): Promise<PersonnelAccount | null> {
  if (!isUuid(userId)) {
    return null;
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    throw userError(error, "Kayıt bulunamadı.");
  }
  if (!data || !isStaffRole(data.role)) {
    return null;
  }
  return {
    id: data.id,
    fullName: data.full_name,
    role: data.role,
    isActive: data.is_active,
  };
}

export type LinkedSite = {
  id: string;
  name: string;
};

export async function listLinkedSites(
  userId: string,
): Promise<{ sites: LinkedSite[]; hasMore: boolean }> {
  if (!isUuid(userId)) {
    return { sites: [], hasMore: false };
  }
  const { from, to } = pageRange(0, CHOICE_SIZE);
  const { data: links, error } = await supabase
    .from("site_members")
    .select("site_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .range(from, to);
  if (error) {
    throw userError(error, "Bağlı şantiyeler alınamadı.");
  }
  const page = takePage(links ?? [], CHOICE_SIZE);
  const ids = page.rows.map((row) => row.site_id);
  if (ids.length === 0) {
    return { sites: [], hasMore: false };
  }
  const { data: sites, error: siteError } = await supabase
    .from("sites")
    .select("id, name")
    .in("id", ids);
  if (siteError) {
    throw userError(siteError, "Bağlı şantiyeler alınamadı.");
  }
  const namesById = new Map((sites ?? []).map((site) => [site.id, site.name]));
  return {
    hasMore: page.hasMore,
    sites: ids.map((id) => ({ id, name: namesById.get(id) ?? "—" })),
  };
}

const INVITE_MESSAGES = new Set([
  "Bu işlem için yetkiniz yok.",
  "Kayıt bulunamadı.",
  "Bu e-posta zaten kayıtlı.",
  "Davet gönderilemedi.",
  "Bilgiler beklenen aralıkta değil.",
]);

function readInviteMessage(value: unknown): string | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as { error?: unknown; message?: unknown };
  const raw =
    typeof record.error === "string"
      ? record.error
      : typeof record.message === "string"
        ? record.message
        : "";
  return INVITE_MESSAGES.has(raw) ? raw : null;
}

export async function invitePersonnel(input: InviteInput): Promise<void> {
  const { data, error } = await supabase.functions.invoke("invite-user", {
    body: {
      email: input.email,
      fullName: input.fullName,
      role: input.role,
      siteId: input.siteId,
      redirectTo: `${window.location.origin}/sifre-yenile`,
    },
  });
  const bodyMessage = readInviteMessage(data);
  if (!error) {
    if (bodyMessage) {
      throw new Error(bodyMessage);
    }
    return;
  }
  if (bodyMessage) {
    throw new Error(bodyMessage);
  }
  const message = error.message ?? "";
  if (
    message.includes("Failed to send a request") ||
    message.includes("not found") ||
    message.includes("404")
  ) {
    throw new Error("Davet servisi yapılandırılmamış.");
  }
  throw userError(error, "Davet gönderilemedi.");
}

export async function saveProfile(input: PersonnelInput, mode: "create" | "edit"): Promise<void> {
  if (!isUuid(input.id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (mode === "create") {
    const { error } = await supabase.from("profiles").insert({
      id: input.id,
      full_name: input.fullName,
      role: input.role,
      is_active: input.isActive,
    });
    if (error) {
      throw userError(error, "Personel kaydedilemedi.", "Bu hesap zaten kayıtlı.");
    }
    return;
  }
  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: input.fullName,
      role: input.role,
      is_active: input.isActive,
    })
    .eq("id", input.id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Personel kaydedilemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function linkMember(siteId: string, userId: string): Promise<void> {
  if (!isUuid(siteId) || !isUuid(userId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data: profile, error: readError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  if (readError) {
    throw userError(readError, "Kayıt bulunamadı.");
  }
  if (!profile || !isStaffRole(profile.role)) {
    throw new Error("Şantiyeye yalnızca şef ve çalışan bağlanır.");
  }
  const { error } = await supabase.from("site_members").insert({
    site_id: siteId,
    user_id: userId,
  });
  if (error) {
    throw userError(error, "Şantiye bağı kurulamadı.", "Bu kişi bu şantiyeye zaten bağlı.");
  }
}

export async function unlinkMember(siteId: string, userId: string): Promise<void> {
  if (!isUuid(siteId) || !isUuid(userId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("site_members")
    .delete()
    .eq("site_id", siteId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Şantiye bağı kaldırılamadı.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}
