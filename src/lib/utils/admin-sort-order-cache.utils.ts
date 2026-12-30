import type { QueryClient, QueryKey } from "@tanstack/react-query";
import type { PaginationMeta } from "@/types/api.types";

export interface ListCacheSnapshot<T> {
  rows: T[];
  /** Largest list total seen on matching list queries. */
  total: number | null;
}

function paginationTotalFromMeta(meta: unknown): number | null {
  if (meta == null || typeof meta !== "object") return null;
  const pagination = (meta as { pagination?: PaginationMeta & { total?: number } }).pagination;
  if (pagination == null) return null;
  if (typeof pagination.totalItems === "number" && Number.isFinite(pagination.totalItems)) {
    return pagination.totalItems;
  }
  if (typeof pagination.total === "number" && Number.isFinite(pagination.total)) {
    return pagination.total;
  }
  return null;
}

/** List rows only — skips detail queries that cache a single `data` object. */
export function listRowsFromQueryCachePayload<T>(payload: unknown): T[] {
  if (payload == null || typeof payload !== "object") return [];
  const data = (payload as { data?: unknown }).data;
  return Array.isArray(data) ? (data as T[]) : [];
}

export function readListCacheSnapshot<T extends { _id?: string }>(
  queryClient: QueryClient,
  queryKeyPrefix: QueryKey,
  filterRow?: (row: T) => boolean
): ListCacheSnapshot<T> {
  const entries = queryClient.getQueriesData({ queryKey: queryKeyPrefix });

  const rows: T[] = [];
  const seenIds = new Set<string>();
  let total: number | null = null;

  for (const [, payload] of entries) {
    const pageTotal = paginationTotalFromMeta(
      payload != null && typeof payload === "object"
        ? (payload as { meta?: unknown }).meta
        : undefined
    );
    if (pageTotal != null) {
      total = total === null ? pageTotal : Math.max(total, pageTotal);
    }

    for (const row of listRowsFromQueryCachePayload<T>(payload)) {
      if (filterRow && !filterRow(row)) continue;
      const id = row._id;
      if (id) {
        if (seenIds.has(id)) continue;
        seenIds.add(id);
      }
      rows.push(row);
    }
  }

  return { rows, total };
}

/** True when cached rows may not include the global highest sort order. */
export function listCacheNeedsRemoteSortOrderHint(snapshot: ListCacheSnapshot<unknown>): boolean {
  if (snapshot.rows.length === 0) {
    return true;
  }
  if (snapshot.total != null && snapshot.rows.length < snapshot.total) {
    return true;
  }
  return false;
}