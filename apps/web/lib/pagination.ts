/** Products per listing page: 6 rows of 4 on desktop, 12 of 2 on phones. */
export const PAGE_SIZE = 24;

export type Page<T> = {
  items: T[];
  /** 1-based, clamped to the pages that exist. */
  page: number;
  pageCount: number;
  total: number;
  /** 1-based position of the first and last item shown. */
  from: number;
  to: number;
};

/** Reads `?page=`; anything missing or invalid is page 1. */
export function parsePage(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function paginate<T>(items: T[], requested: number): Page<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, requested), pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const shown = items.slice(start, start + PAGE_SIZE);

  return {
    items: shown,
    page,
    pageCount,
    total,
    from: total ? start + 1 : 0,
    to: start + shown.length,
  };
}

/**
 * Page numbers to show around the current one, with gaps as null:
 * 1 … 4 5 6 … 12. Always includes the first and last page.
 */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b);

  const result: (number | null)[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev > 1) {
      // A gap of exactly one page is shown as that page, not as "…".
      result.push(p - prev === 2 ? prev + 1 : null);
    }
    result.push(p);
  });
  return result;
}
