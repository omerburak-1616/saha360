export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_FILE_MB = 20;

export const MIME_BY_EXTENSION: Record<string, string> = {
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

export type CheckedFile = {
  mime: string;
  fileName: string;
};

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

export function inspectFile(file: {
  size: number;
  type: string;
  name: string;
}): { ok: true; value: CheckedFile } | { ok: false; message: string } {
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, message: `Dosya ${MAX_FILE_MB} MB sınırını aşıyor.` };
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
