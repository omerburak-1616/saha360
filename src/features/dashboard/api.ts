import { userError } from "../../lib/db-error.ts";
import { isUuid } from "../../lib/input.ts";
import { supabase } from "../../lib/supabase.ts";
import type { FinanceKind, TaskStatus } from "../../types/database.ts";

const TASK_STATUSES: readonly TaskStatus[] = ["bekliyor", "devam", "tamamlandi"];
const MONTH_LABELS = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
] as const;
const ROW_CAP = 1000;
const STOCK_CAP = 20;

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  bekliyor: "Bekliyor",
  devam: "Devam ediyor",
  tamamlandi: "Tamamlandı",
};

export type TaskChartPoint = {
  label: string;
  count: number;
};

export type StockChartPoint = {
  name: string;
  quantity: number;
};

export type FinanceChartPoint = {
  label: string;
  gelir: number;
  gider: number;
};

export type ChartData = {
  tasks: TaskChartPoint[];
  tasksTruncated: boolean;
  stock: StockChartPoint[];
  stockTruncated: boolean;
  months: FinanceChartPoint[];
  financeTruncated: boolean;
  startDate: string;
  endDate: string;
};

type MonthSlot = {
  key: string;
  label: string;
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function istanbulParts(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

function chartWindow(now: Date): {
  startDate: string;
  endDate: string;
  startTimestamp: string;
  months: MonthSlot[];
} {
  const today = istanbulParts(now);
  const months: MonthSlot[] = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const cursor = new Date(Date.UTC(today.year, today.month - 1 - offset, 1));
    const year = cursor.getUTCFullYear();
    const month = cursor.getUTCMonth() + 1;
    months.push({
      key: `${year}-${pad(month)}`,
      label: MONTH_LABELS[month - 1] ?? "",
    });
  }
  const startDate = `${months[0]?.key ?? "1970-01"}-01`;
  return {
    startDate,
    endDate: `${today.year}-${pad(today.month)}-${pad(today.day)}`,
    startTimestamp: `${startDate}T00:00:00+03:00`,
    months,
  };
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

function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus);
}

function isFinanceKind(value: string): value is FinanceKind {
  return value === "gelir" || value === "gider";
}

export async function loadCharts(siteId: string): Promise<ChartData> {
  if (!isUuid(siteId)) {
    throw new Error("Kayıt bulunamadı.");
  }
  const span = chartWindow(new Date());
  const [tasksResult, stockResult, financeResult] = await Promise.all([
    supabase
      .from("tasks")
      .select("status")
      .eq("site_id", siteId)
      .gte("created_at", span.startTimestamp)
      .limit(ROW_CAP + 1),
    supabase
      .from("materials")
      .select("name, quantity")
      .eq("site_id", siteId)
      .gt("quantity", 0)
      .order("quantity", { ascending: false })
      .limit(STOCK_CAP + 1),
    supabase
      .from("finance_entries")
      .select("kind, amount, entry_date")
      .eq("site_id", siteId)
      .gte("entry_date", span.startDate)
      .lte("entry_date", span.endDate)
      .limit(ROW_CAP + 1),
  ]);
  if (tasksResult.error) {
    throw userError(tasksResult.error, "Grafikler alınamadı.");
  }
  if (stockResult.error) {
    throw userError(stockResult.error, "Grafikler alınamadı.");
  }
  if (financeResult.error) {
    throw userError(financeResult.error, "Grafikler alınamadı.");
  }

  const taskRows = tasksResult.data ?? [];
  const counts: Record<TaskStatus, number> = {
    bekliyor: 0,
    devam: 0,
    tamamlandi: 0,
  };
  for (const row of taskRows.slice(0, ROW_CAP)) {
    if (isTaskStatus(row.status)) {
      counts[row.status] += 1;
    }
  }

  const stockRows = stockResult.data ?? [];
  const financeRows = financeResult.data ?? [];
  const buckets = new Map<string, { gelir: number; gider: number }>();
  for (const month of span.months) {
    buckets.set(month.key, { gelir: 0, gider: 0 });
  }
  for (const row of financeRows.slice(0, ROW_CAP)) {
    const key = row.entry_date.slice(0, 7);
    const bucket = buckets.get(key);
    if (!bucket || !isFinanceKind(row.kind)) {
      continue;
    }
    bucket[row.kind] = addMoney(bucket[row.kind], readAmount(row.amount));
  }

  return {
    tasks: TASK_STATUSES.map((status) => ({
      label: TASK_STATUS_LABEL[status],
      count: counts[status],
    })),
    tasksTruncated: taskRows.length > ROW_CAP,
    stock: stockRows.slice(0, STOCK_CAP).map((row) => ({
      name: row.name,
      quantity: readAmount(row.quantity),
    })),
    stockTruncated: stockRows.length > STOCK_CAP,
    months: span.months.map((month) => ({
      label: month.label,
      gelir: buckets.get(month.key)?.gelir ?? 0,
      gider: buckets.get(month.key)?.gider ?? 0,
    })),
    financeTruncated: financeRows.length > ROW_CAP,
    startDate: span.startDate,
    endDate: span.endDate,
  };
}
