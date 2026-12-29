import { userError } from "../../lib/db-error.ts";
import type { ParseResult } from "../../lib/input.ts";
import { isIsoDate, isUuid } from "../../lib/input.ts";
import { pageRange, takePage } from "../../lib/pagination.ts";
import { supabase } from "../../lib/supabase.ts";
import type { FinanceKind } from "../../types/database.ts";

const KINDS: readonly FinanceKind[] = ["gelir", "gider"];
const SUM_CAP = 1000;

export const FINANCE_KIND_LABEL: Record<FinanceKind, string> = {
  gelir: "Gelir",
  gider: "Gider",
};

export type FinanceInput = {
  siteId: string;
  kind: FinanceKind;
  amount: number;
  category: string;
  entryDate: string;
  note: string;
};

export type FinanceListRow = {
  id: string;
  siteName: string;
  kind: FinanceKind;
  amount: number;
  category: string;
  entryDate: string;
  note: string;
};

export type FinanceRecord = FinanceInput & {
  id: string;
};

export type FinanceFilter = {
  siteId: string | null;
  from: string | null;
  to: string | null;
};

export type FinanceTotals = {
  income: number;
  expense: number;
  truncated: boolean;
};

function isKind(value: string): value is FinanceKind {
  return KINDS.includes(value as FinanceKind);
}

function parseMoney(raw: string): number | null {
  const trimmed = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0 || value > 999999999999.99) {
    return null;
  }
  return value;
}

function readAmount(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return parsed;
}

function addMoney(total: number, amount: number): number {
  return Math.round((total + amount) * 100) / 100;
}

function assertFilter(input: FinanceFilter): void {
  if (input.siteId !== null && !isUuid(input.siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (input.from !== null && !isIsoDate(input.from)) {
    throw new Error("Bilgiler beklenen aralıkta değil.");
  }
  if (input.to !== null && !isIsoDate(input.to)) {
    throw new Error("Bilgiler beklenen aralıkta değil.");
  }
  if (input.from && input.to && input.from > input.to) {
    throw new Error("Bilgiler beklenen aralıkta değil.");
  }
}

export function parseFinanceForm(input: {
  siteId: string;
  kind: string;
  amount: string;
  category: string;
  entryDate: string;
  note: string;
}): ParseResult<FinanceInput> {
  const errors: Record<string, string> = {};
  const category = input.category.trim();
  const note = input.note.trim();
  const amount = parseMoney(input.amount);
  if (!isUuid(input.siteId)) {
    errors["finance-site"] = "Şantiye seçin.";
  }
  if (!isKind(input.kind)) {
    errors["finance-kind"] = "Tür seçin.";
  }
  if (amount === null) {
    errors["finance-amount"] = "Tutar sıfırdan büyük olmalıdır.";
  }
  if (category.length < 1) {
    errors["finance-category"] = "Kategori zorunludur.";
  } else if (category.length > 80) {
    errors["finance-category"] = "Kategori en fazla 80 karakter olabilir.";
  }
  if (!isIsoDate(input.entryDate)) {
    errors["finance-date"] = "Tarih geçerli değil.";
  }
  if (note.length > 500) {
    errors["finance-note"] = "Not en fazla 500 karakter olabilir.";
  }
  if (Object.keys(errors).length > 0 || !isKind(input.kind) || amount === null) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      siteId: input.siteId,
      kind: input.kind,
      amount,
      category,
      entryDate: input.entryDate,
      note,
    },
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

export async function listFinanceEntries(
  input: FinanceFilter & { page: number },
): Promise<{ rows: FinanceListRow[]; hasMore: boolean }> {
  assertFilter(input);
  const { from, to } = pageRange(input.page);
  let query = supabase
    .from("finance_entries")
    .select("id, site_id, kind, amount, category, entry_date, note")
    .order("entry_date", { ascending: false })
    .order("id", { ascending: false });
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.from) {
    query = query.gte("entry_date", input.from);
  }
  if (input.to) {
    query = query.lte("entry_date", input.to);
  }
  const { data, error } = await query.range(from, to);
  if (error) {
    throw userError(error, "Gelir ve gider alınamadı.");
  }
  const pageResult = takePage(data ?? []);
  const names = await siteNameMap(pageResult.rows.map((row) => row.site_id));
  return {
    hasMore: pageResult.hasMore,
    rows: pageResult.rows.flatMap((row) => {
      if (!isKind(row.kind)) {
        return [];
      }
      return [
        {
          id: row.id,
          siteName: names.get(row.site_id) ?? "—",
          kind: row.kind,
          amount: readAmount(row.amount),
          category: row.category,
          entryDate: row.entry_date,
          note: row.note,
        },
      ];
    }),
  };
}

export async function sumFinanceEntries(input: FinanceFilter): Promise<FinanceTotals> {
  assertFilter(input);
  let query = supabase.from("finance_entries").select("kind, amount");
  if (input.siteId) {
    query = query.eq("site_id", input.siteId);
  }
  if (input.from) {
    query = query.gte("entry_date", input.from);
  }
  if (input.to) {
    query = query.lte("entry_date", input.to);
  }
  const { data, error } = await query.limit(SUM_CAP + 1);
  if (error) {
    throw userError(error, "Gelir ve gider alınamadı.");
  }
  const rows = data ?? [];
  const truncated = rows.length > SUM_CAP;
  let income = 0;
  let expense = 0;
  for (const row of rows.slice(0, SUM_CAP)) {
    const amount = readAmount(row.amount);
    if (row.kind === "gelir") {
      income = addMoney(income, amount);
    } else if (row.kind === "gider") {
      expense = addMoney(expense, amount);
    }
  }
  return { income, expense, truncated };
}

export async function readFinanceEntry(id: string): Promise<FinanceRecord | null> {
  if (!isUuid(id)) {
    return null;
  }
  const { data, error } = await supabase
    .from("finance_entries")
    .select("id, site_id, kind, amount, category, entry_date, note")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw userError(error, "Kayıt bulunamadı.");
  }
  if (!data || !isKind(data.kind)) {
    return null;
  }
  return {
    id: data.id,
    siteId: data.site_id,
    kind: data.kind,
    amount: readAmount(data.amount),
    category: data.category,
    entryDate: data.entry_date,
    note: data.note,
  };
}

export async function createFinanceEntry(input: FinanceInput, createdBy: string): Promise<void> {
  if (!isUuid(createdBy) || !isUuid(input.siteId) || !isIsoDate(input.entryDate)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (input.amount <= 0) {
    throw new Error("Tutar sıfırdan büyük olmalıdır.");
  }
  const { error } = await supabase.from("finance_entries").insert({
    site_id: input.siteId,
    kind: input.kind,
    amount: input.amount,
    category: input.category,
    entry_date: input.entryDate,
    note: input.note,
    created_by: createdBy,
  });
  if (error) {
    throw userError(error, "Kayıt eklenemedi.");
  }
}

export async function updateFinanceEntry(id: string, input: FinanceInput): Promise<void> {
  if (!isUuid(id) || !isUuid(input.siteId) || !isIsoDate(input.entryDate)) {
    throw new Error("Kayıt bulunamadı.");
  }
  if (input.amount <= 0) {
    throw new Error("Tutar sıfırdan büyük olmalıdır.");
  }
  const { data, error } = await supabase
    .from("finance_entries")
    .update({
      site_id: input.siteId,
      kind: input.kind,
      amount: input.amount,
      category: input.category,
      entry_date: input.entryDate,
      note: input.note,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Kayıt güncellenemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}

export async function deleteFinanceEntry(id: string): Promise<void> {
  if (!isUuid(id)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const { data, error } = await supabase
    .from("finance_entries")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    throw userError(error, "Kayıt silinemedi.");
  }
  if (!data) {
    throw new Error("Kayıt bulunamadı.");
  }
}
