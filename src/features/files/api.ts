import { userError } from "../../lib/db-error.ts";
import { isUuid } from "../../lib/input.ts";
import { pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { UserRole } from "../../types/database.ts";

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
const SIGNED_URL_SECONDS = 60;

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

export const MIME_LABEL: Record<string, string> = {
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "application/pdf": "PDF",
};

export type FileListRow = {
  id: string;
  siteId: string;
  siteName: string;
  fileName: string;
  mime: string;
  sizeBytes: number;
  storagePath: string;
  createdAt: string;
};

export type CheckedFile = {
  mime: string;
  fileName: string;
};

export function filesPath(role: UserRole): string {
  if (role === "admin") {
    return "/admin/belgeler";
  }
  if (role === "santiye_sefi") {
    return "/sef/belgeler";
  }
  return "/calisan/belgeler";
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${new Intl.NumberFormat("tr-TR").format(bytes)} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(bytes / 1024)} KB`;
  }
  return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(bytes / (1024 * 1024))} MB`;
}

function extensionOf(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) {
    return "";
  }
  return base.slice(dot + 1).toLowerCase();
}

function displayName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "";
  let cleaned = "";
  for (const char of base) {
    if (char.charCodeAt(0) >= 32) {
      cleaned += char;
    }
  }
  cleaned = cleaned.trim();
  if (cleaned.length < 1) {
    return "belge";
  }
  return cleaned.slice(0, 200);
}

export function inspectFile(file: File): { ok: true; value: CheckedFile } | { ok: false; message: string } {
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, message: "Dosya 5 MB sınırını aşıyor." };
  }
  if (file.size < 1) {
    return { ok: false, message: "Dosya boş." };
  }
  const mime = file.type === "image/jpg" ? "image/jpeg" : file.type;
  const expected = MIME_BY_EXTENSION[extensionOf(file.name)];
  if (!expected || mime !== expected || !MIME_LABEL[mime]) {
    return { ok: false, message: "Yalnız JPEG, PNG, WebP veya PDF yüklenir." };
  }
  return { ok: true, value: { mime, fileName: displayName(file.name) } };
}

async function siteNameMap(siteIds: readonly string[]): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (siteIds.length === 0) {
    return names;
  }
  const { data, error } = await supabase.from("sites").select("id, name").in("id", [...siteIds]);
  if (error) {
    throw userError(error, "Kayıtlar alınamadı.");
  }
  for (const site of data ?? []) {
    names.set(site.id, site.name);
  }
  return names;
}

export async function listDocuments(input: {
  siteId: string | null;
  page: number;
}): Promise<{ rows: FileListRow[]; hasMore: boolean }> {
  if (input.siteId !== null && !isUuid(input.siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("documents")
    .select("id, site_id, storage_path, file_name, mime, size_bytes, created_at")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Belgeler alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const names = await siteNameMap(pageResult.rows.map((row) => row.site_id));
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!MIME_LABEL[row.mime] || !row.storage_path.startsWith(`${row.site_id}/`)) {
        return [];
      }
      return [
        {
          id: row.id,
          siteId: row.site_id,
          siteName: names.get(row.site_id) ?? "—",
          fileName: row.file_name,
          mime: row.mime,
          sizeBytes: row.size_bytes,
          storagePath: row.storage_path,
          createdAt: row.created_at,
        },
      ];
    }),
  };
}

export async function uploadDocument(
  file: File,
  siteId: string,
  uploadedBy: string,
): Promise<void> {
  if (!isUuid(siteId) || !isUuid(uploadedBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const checked = inspectFile(file);
  if (!checked.ok) {
    throw new Error(checked.message);
  }
  const storagePath = `${siteId.toLowerCase()}/${crypto.randomUUID()}`;
  const uploaded = await supabase.storage.from("site-files").upload(storagePath, file, {
    contentType: checked.value.mime,
    upsert: false,
  });
  if (uploaded.error) {
    throw userError(uploaded.error, "Dosya yüklenemedi.");
  }
  const inserted = await supabase.from("documents").insert({
    site_id: siteId,
    storage_path: storagePath,
    file_name: checked.value.fileName,
    mime: checked.value.mime,
    size_bytes: file.size,
    uploaded_by: uploadedBy,
  });
  if (inserted.error) {
    await supabase.storage.from("site-files").remove([storagePath]);
    throw userError(inserted.error, "Dosya kaydedilemedi.");
  }
}

export async function deleteDocument(row: {
  id: string;
  siteId: string;
  storagePath: string;
}): Promise<void> {
  if (!isUuid(row.id) || !isUuid(row.siteId) || !row.storagePath.startsWith(`${row.siteId}/`)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("documents")
    .delete()
    .eq("id", row.id)
    .eq("site_id", row.siteId)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Belge silinemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
  const removed = await supabase.storage.from("site-files").remove([row.storagePath]);
  if (removed.error) {
    throw userError(removed.error, "Belge kaydı silindi. Dosya deposundan kaldırılamadı.");
  }
}

export async function openDocument(row: {
  siteId: string;
  storagePath: string;
}): Promise<string> {
  if (!isUuid(row.siteId) || !row.storagePath.startsWith(`${row.siteId}/`)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase.storage
    .from("site-files")
    .createSignedUrl(row.storagePath, SIGNED_URL_SECONDS);
  const signedUrl = data?.signedUrl;
  if (error || !signedUrl) {
    throw userError(error ?? {}, "Dosya açılamadı.");
  }
  return signedUrl;
}
