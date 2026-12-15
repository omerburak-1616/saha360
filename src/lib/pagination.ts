export const PAGE_SIZE = 20;

export function readPage(params: URLSearchParams): number {
  const raw = Number(params.get("sayfa"));
  if (!Number.isInteger(raw) || raw < 1) {
    return 0;
  }
  return raw - 1;
}

export function pageRange(page: number): { from: number; to: number } {
  const index = Number.isInteger(page) && page > 0 ? page : 0;
  const from = index * PAGE_SIZE;
  return { from, to: from + PAGE_SIZE };
}

// PostgREST uçları dahil sayar. Bir fazla satır, sonraki sayfa var demektir.
export function takePage<T>(rows: readonly T[]): { rows: T[]; hasMore: boolean } {
  if (rows.length > PAGE_SIZE) {
    return { rows: rows.slice(0, PAGE_SIZE), hasMore: true };
  }
  return { rows: [...rows], hasMore: false };
}
