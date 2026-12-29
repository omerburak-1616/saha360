import { userError } from "../../lib/db-error.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isUuid } from "../../lib/input.ts";
import { CHOICE_SIZE, pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { MaterialRequestStatus, StockDirection, UserRole } from "../../types/database.ts";

const REQUEST_STATUSES: readonly MaterialRequestStatus[] = [
  "beklemede",
  "onaylandi",
  "reddedildi",
];

export const REQUEST_STATUS_LABEL: Record<MaterialRequestStatus, string> = {
  beklemede: "Beklemede",
  onaylandi: "Onaylandı",
  reddedildi: "Reddedildi",
};

export const REQUEST_STATUS_TONE = {
  beklemede: "warning",
  onaylandi: "success",
  reddedildi: "danger",
} as const;

export const DIRECTION_LABEL: Record<StockDirection, string> = {
  giris: "Giriş",
  cikis: "Çıkış",
};

export type MaterialInput = {
  siteId: string;
  name: string;
  unit: string;
  quantity: number;
};

export type MaterialListRow = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  siteName: string;
};

export type MaterialRecord = {
  id: string;
  siteId: string;
  name: string;
  unit: string;
  quantity: number;
};

export type MaterialChoice = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
};

export type RequestInput = {
  siteId: string;
  name: string;
  unit: string;
  quantity: number;
  note: string;
};

export type RequestListRow = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  note: string;
  status: MaterialRequestStatus;
  siteName: string;
  createdAt: string;
};

export type StockInInput = {
  materialId: string;
  quantity: number;
  note: string;
};

export type StockCorrectInput = {
  materialId: string;
  direction: StockDirection;
  quantity: number;
  note: string;
};

export type StockMovementListRow = {
  id: string;
  materialName: string;
  unit: string;
  direction: StockDirection;
  quantity: number;
  note: string;
  siteName: string;
  createdAt: string;
};

export function materialsPath(role: UserRole): string {
  if (role === "admin") {
    return "/admin/malzeme";
  }
  return "/sef/malzeme";
}

export function requestsPath(role: UserRole): string {
  if (role === "admin") {
    return "/admin/talepler";
  }
  if (role === "santiye_sefi") {
    return "/sef/talepler";
  }
  return "/calisan/talepler";
}

export function stockPath(role: UserRole): string {
  if (role === "admin") {
    return "/admin/stok";
  }
  return "/sef/stok";
}

export function formatAmount(value: number, unit: string): string {
  const amount = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
  return `${amount} ${unit}`;
}

function readQuantity(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return 0;
  }
  return parsed;
}

function parseAmount(raw: string, allowZero: boolean): number | null {
  const trimmed = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value > 9999999999.99) {
    return null;
  }
  if (allowZero ? value < 0 : value <= 0) {
    return null;
  }
  return value;
}

function stockError(error: { code?: string; message?: string }, fallback: string): Error {
  if (error.code === "P0001" || (error.message ?? "").includes("Stok yeterli değil")) {
    return new Error("Stok yeterli değil.");
  }
  return userError(error, fallback);
}

export function parseMaterialForm(input: {
  siteId: string;
  name: string;
  unit: string;
  quantity: string;
}): ParseResult<MaterialInput> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const unit = input.unit.trim();
  const quantity = parseAmount(input.quantity, true);
  if (!isUuid(input.siteId)) {
    errors["material-site"] = "Şantiye seçin.";
  }
  if (name.length < 1) {
    errors["material-name"] = "Ad zorunludur.";
  } else if (name.length > 160) {
    errors["material-name"] = "Ad en fazla 160 karakter olabilir.";
  }
  if (unit.length < 1) {
    errors["material-unit"] = "Birim zorunludur.";
  } else if (unit.length > 20) {
    errors["material-unit"] = "Birim en fazla 20 karakter olabilir.";
  }
  if (quantity === null) {
    errors["material-quantity"] = "Başlangıç miktarı sıfır veya daha büyük olmalıdır.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { siteId: input.siteId, name, unit, quantity: quantity ?? 0 },
  };
}

export function parseRequestForm(input: {
  siteId: string;
  name: string;
  unit: string;
  quantity: string;
  note: string;
}): ParseResult<RequestInput> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const unit = input.unit.trim();
  const note = input.note.trim();
  const quantity = parseAmount(input.quantity, false);
  if (!isUuid(input.siteId)) {
    errors["request-site"] = "Şantiye seçin.";
  }
  if (name.length < 1) {
    errors["request-name"] = "Ad zorunludur.";
  } else if (name.length > 160) {
    errors["request-name"] = "Ad en fazla 160 karakter olabilir.";
  }
  if (unit.length < 1) {
    errors["request-unit"] = "Birim zorunludur.";
  } else if (unit.length > 20) {
    errors["request-unit"] = "Birim en fazla 20 karakter olabilir.";
  }
  if (quantity === null) {
    errors["request-quantity"] = "Miktar sıfırdan büyük olmalıdır.";
  }
  if (note.length > 500) {
    errors["request-note"] = "Açıklama en fazla 500 karakter olabilir.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { siteId: input.siteId, name, unit, quantity: quantity ?? 0, note },
  };
}

export function parseMaterialEditForm(input: {
  name: string;
  unit: string;
}): ParseResult<{ name: string; unit: string }> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const unit = input.unit.trim();
  if (name.length < 1) {
    errors["material-name"] = "Ad zorunludur.";
  } else if (name.length > 160) {
    errors["material-name"] = "Ad en fazla 160 karakter olabilir.";
  }
  if (unit.length < 1) {
    errors["material-unit"] = "Birim zorunludur.";
  } else if (unit.length > 20) {
    errors["material-unit"] = "Birim en fazla 20 karakter olabilir.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, value: { name, unit } };
}

export function parseStockInForm(input: {
  materialId: string;
  quantity: string;
  note: string;
}): ParseResult<StockInInput> {
  const errors: Record<string, string> = {};
  const note = input.note.trim();
  const quantity = parseAmount(input.quantity, false);
  if (!isUuid(input.materialId)) {
    errors["stock-material"] = "Malzeme seçin.";
  }
  if (quantity === null) {
    errors["stock-quantity"] = "Giriş miktarı sıfırdan büyük olmalıdır.";
  }
  if (note.length > 500) {
    errors["stock-note"] = "Açıklama en fazla 500 karakter olabilir.";
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { materialId: input.materialId, quantity: quantity ?? 0, note },
  };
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

export async function listMaterials(input: {
  siteId: string | null;
  page: number;
}): Promise<{ rows: MaterialListRow[]; hasMore: boolean }> {
  if (input.siteId !== null && !isUuid(input.siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("materials")
    .select("id, site_id, name, unit, quantity")
    .order("name", { ascending: true });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Malzemeler alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const names = await siteNameMap(pageResult.rows.map((row) => row.site_id));
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.map((row) => ({
      id: row.id,
      name: row.name,
      unit: row.unit,
      quantity: readQuantity(row.quantity),
      siteName: names.get(row.site_id) ?? "—",
    })),
  };
}

export async function listMaterialChoices(
  siteId: string,
): Promise<{ rows: MaterialChoice[]; hasMore: boolean }> {
  if (!isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(0, CHOICE_SIZE);
  const { data, error } = await supabase
    .from("materials")
    .select("id, name, unit, quantity")
    .eq("site_id", siteId)
    .order("name", { ascending: true })
    .range(from, to);
  if (error) {
    throw userError(error, "Malzemeler alınamadı.");
  }
  const pageResult = takePage(data ?? [], CHOICE_SIZE);
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.map((row) => ({
      id: row.id,
      name: row.name,
      unit: row.unit,
      quantity: readQuantity(row.quantity),
    })),
  };
}

export function parseStockCorrectForm(input: {
  materialId: string;
  direction: string;
  quantity: string;
  note: string;
}): ParseResult<StockCorrectInput> {
  const errors: Record<string, string> = {};
  const note = input.note.trim();
  const quantity = parseAmount(input.quantity, false);
  if (!isUuid(input.materialId)) {
    errors["correct-material"] = "Malzeme seçin.";
  }
  if (input.direction !== "giris" && input.direction !== "cikis") {
    errors["correct-direction"] = "Hareket seçin.";
  }
  if (quantity === null) {
    errors["correct-quantity"] = "Miktar sıfırdan büyük olmalıdır.";
  }
  if (note.length < 1) {
    errors["correct-note"] = "Düzeltme için açıklama zorunludur.";
  } else if (note.length > 500) {
    errors["correct-note"] = "Açıklama en fazla 500 karakter olabilir.";
  }
  if (
    Object.keys(errors).length > 0 ||
    (input.direction !== "giris" && input.direction !== "cikis")
  ) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      materialId: input.materialId,
      direction: input.direction,
      quantity: quantity ?? 0,
      note,
    },
  };
}

export async function readMaterial(id: string): Promise<MaterialRecord | null> {
  if (!isUuid(id)) {
    return null;
  }
  const { data, error } = await supabase
    .from("materials")
    .select("id, site_id, name, unit, quantity")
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
    name: data.name,
    unit: data.unit,
    quantity: readQuantity(data.quantity),
  };
}

export async function createMaterial(input: MaterialInput): Promise<void> {
  const { error } = await supabase.rpc("create_material", {
    p_site_id: input.siteId,
    p_material_name: input.name,
    p_material_unit: input.unit,
    p_initial_quantity: input.quantity,
  });
  if (error) {
    throw userError(error, "Malzeme kaydedilemedi.", "Bu şantiyede aynı ad ve birim zaten var.");
  }
}

export async function updateMaterial(
  id: string,
  input: { name: string; unit: string },
): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("materials")
    .update({ name: input.name, unit: input.unit })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Malzeme kaydedilemedi.", "Bu şantiyede aynı ad ve birim zaten var.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function deleteMaterial(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { count, error: countError } = await supabase
    .from("stock_movements")
    .select("id", { count: "exact", head: true })
    .eq("material_id", id);
  if (countError) {
    throw userError(countError, "Malzeme silinemedi.");
  }
  if ((count ?? 0) > 0) {
    throw new Error("Stok geçmişi olduğu için malzeme silinemez.");
  }
  const { data, error } = await supabase
    .from("materials")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Malzeme silinemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function countPendingRequests(): Promise<number> {
  const { count, error } = await supabase
    .from("material_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "beklemede");
  if (error) {
    throw userError(error, "Özet alınamadı.");
  }
  return count ?? 0;
}

export async function listRequests(input: {
  siteId: string | null;
  requestedBy: string | null;
  page: number;
}): Promise<{ rows: RequestListRow[]; hasMore: boolean }> {
  if (input.siteId !== null && !isUuid(input.siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (input.requestedBy !== null && !isUuid(input.requestedBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("material_requests")
    .select("id, site_id, material_name, quantity, unit, status, note, created_at")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.requestedBy) {
    query = query.eq("requested_by", input.requestedBy);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Talepler alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const names = await siteNameMap(pageResult.rows.map((row) => row.site_id));
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!REQUEST_STATUSES.includes(row.status)) {
        return [];
      }
      return [
        {
          id: row.id,
          name: row.material_name,
          unit: row.unit,
          quantity: readQuantity(row.quantity),
          note: row.note,
          status: row.status,
          siteName: names.get(row.site_id) ?? "—",
          createdAt: row.created_at,
        },
      ];
    }),
  };
}

export async function createRequest(input: RequestInput, requestedBy: string): Promise<void> {
  if (!isUuid(requestedBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { error } = await supabase.from("material_requests").insert({
    site_id: input.siteId,
    material_name: input.name,
    quantity: input.quantity,
    unit: input.unit,
    note: input.note,
    status: "beklemede",
    requested_by: requestedBy,
    reviewed_by: null,
  });
  if (error) {
    throw userError(error, "Talep kaydedilemedi.");
  }
}

export async function approveRequest(requestId: string): Promise<void> {
  if (!isUuid(requestId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { error } = await supabase.rpc("approve_material_request", { request_id: requestId });
  if (error) {
    throw stockError(error, "Talep onaylanamadı.");
  }
}

export async function rejectRequest(requestId: string, reviewerId: string): Promise<void> {
  if (!isUuid(requestId) || !isUuid(reviewerId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("material_requests")
    .update({ status: "reddedildi", reviewed_by: reviewerId })
    .eq("id", requestId)
    .eq("status", "beklemede")
    .select("id");
  if (error) {
    throw userError(error, "Talep reddedilemedi.");
  }
  if (!data || data.length === 0) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function listStockMovements(input: {
  siteId: string | null;
  page: number;
}): Promise<{ rows: StockMovementListRow[]; hasMore: boolean }> {
  if (input.siteId !== null && !isUuid(input.siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("stock_movements")
    .select("id, site_id, material_id, direction, quantity, note, created_at")
    .order("created_at", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Stok hareketleri alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const siteNames = await siteNameMap(pageResult.rows.map((row) => row.site_id));
  const materialIds = [...new Set(pageResult.rows.map((row) => row.material_id))];
  const materials = new Map<string, { name: string; unit: string }>();
  if (materialIds.length > 0) {
    const { data: cards, error: cardError } = await supabase
      .from("materials")
      .select("id, name, unit")
      .in("id", materialIds);
    if (cardError) {
      throw userError(cardError, "Stok hareketleri alınamadı.");
    }
    for (const card of cards ?? []) {
      materials.set(card.id, { name: card.name, unit: card.unit });
    }
  }
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (row.direction !== "giris" && row.direction !== "cikis") {
        return [];
      }
      const card = materials.get(row.material_id);
      return [
        {
          id: row.id,
          materialName: card?.name ?? "—",
          unit: card?.unit ?? "",
          direction: row.direction,
          quantity: readQuantity(row.quantity),
          note: row.note,
          siteName: siteNames.get(row.site_id) ?? "—",
          createdAt: row.created_at,
        },
      ];
    }),
  };
}

export async function receiveStock(input: StockInInput, createdBy: string): Promise<void> {
  await writeStockMovement(
    {
      materialId: input.materialId,
      direction: "giris",
      quantity: input.quantity,
      note: input.note,
    },
    createdBy,
    "Stok girişi kaydedilemedi.",
  );
}

export async function correctStock(input: StockCorrectInput, createdBy: string): Promise<void> {
  await writeStockMovement(input, createdBy, "Düzeltme hareketi kaydedilemedi.");
}

async function writeStockMovement(
  input: StockCorrectInput,
  createdBy: string,
  fallback: string,
): Promise<void> {
  if (!isUuid(createdBy)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data: card, error: cardError } = await supabase
    .from("materials")
    .select("id, site_id")
    .eq("id", input.materialId)
    .maybeSingle();
  if (cardError) {
    throw userError(cardError, fallback);
  }
  if (!card) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { error } = await supabase.from("stock_movements").insert({
    site_id: card.site_id,
    material_id: card.id,
    direction: input.direction,
    quantity: input.quantity,
    note: input.note,
    created_by: createdBy,
  });
  if (error) {
    throw stockError(error, fallback);
  }
}
