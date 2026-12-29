export const PAGE_SIZE = 20;
export const CHOICE_SIZE = 100;

export function readPage(params: URLSearchParams): number {
  const raw = Number(params.get("sayfa"));
  if (!Number.isInteger(raw) || raw < 1) {
    return 0;
  }
  return raw - 1;
}

export function pageRange(page: number, size: number = PAGE_SIZE): { from: number; to: number } {
  const index = Number.isInteger(page) && page > 0 ? page : 0;
  const pageSize = Number.isInteger(size) && size > 0 ? size : PAGE_SIZE;
  const from = index * pageSize;
  return { from, to: from + pageSize };
}

// PostgREST uçları dahil sayar. Bir fazla satır, sonraki sayfa var demektir.
export function takePage<T>(
  rows: readonly T[],
  size: number = PAGE_SIZE,
): { rows: T[]; hasMore: boolean } {
  const pageSize = Number.isInteger(size) && size > 0 ? size : PAGE_SIZE;
  if (rows.length > pageSize) {
    return { rows: rows.slice(0, pageSize), hasMore: true };
  }
  return { rows: [...rows], hasMore: false };
}
