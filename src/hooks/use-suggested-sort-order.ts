"use client";

import { useMemo } from "react";
import { useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import {
  listCacheNeedsRemoteSortOrderHint,
  readListCacheSnapshot,
} from "@/lib/utils/admin-sort-order-cache.utils";
import {
  ADMIN_SORT_ORDER_MIN_ONE,
  suggestNextSortOrder,
  suggestNextSortOrderAfterHighest,
} from "@/lib/utils/admin-sort-order.utils";

export interface UseSuggestedSortOrderOptions<T extends { _id?: string }> {
  enabled: boolean;
  /** Matches list directory queries, e.g. `["product-packaging"]` or `["categories", "main"]`. */
  listCacheKeyPrefix: QueryKey;
  getSortOrder: (row: T) => number | null | undefined;
  min?: number;
  filterRow?: (row: T) => boolean;
  /**
   * Optional one-row fetch when the list cache is empty or incomplete.
   * Use `perPage: 1` + `sort: sortOrder` + `order: desc` — not a 500-row load.
   */
  remoteHighestRow?: () => Promise<{ data?: T[] }>;
  remoteQueryKey?: QueryKey;
}

/**
 * Suggests the next sort order from existing list query cache (no extra API when the list was opened first).
 * Falls back to a single-row remote fetch only when cache cannot represent the highest sort order.
 */
export function useSuggestedSortOrder<T extends { _id?: string }>({
  enabled,
  listCacheKeyPrefix,
  getSortOrder,
  min = ADMIN_SORT_ORDER_MIN_ONE,
  filterRow,
  remoteHighestRow,
  remoteQueryKey,
}: UseSuggestedSortOrderOptions<T>) {
  const queryClient = useQueryClient();

  const cacheSnapshot = useMemo(
    () => readListCacheSnapshot<T>(queryClient, listCacheKeyPrefix, filterRow),
    [queryClient, listCacheKeyPrefix, filterRow]
  );

  const needsRemote = enabled && listCacheNeedsRemoteSortOrderHint(cacheSnapshot);

  const remoteQuery = useQuery({
    queryKey: remoteQueryKey ?? [...listCacheKeyPrefix, "sort-order-highest"],
    queryFn: remoteHighestRow!,
    enabled: needsRemote && remoteHighestRow != null,
    staleTime: 30_000,
  });

  const suggestedSortOrder = useMemo(() => {
    if (!enabled) return undefined;

    if (cacheSnapshot.rows.length === 0 && cacheSnapshot.total === 0) {
      return min;
    }

    if (!needsRemote) {
      if (cacheSnapshot.rows.length > 0) {
        return suggestNextSortOrder(
          cacheSnapshot.rows.map((row) => getSortOrder(row)),
          { min }
        );
      }
      return min;
    }

    if (remoteQuery.isSuccess) {
      const highest = remoteQuery.data?.data?.[0];
      const value = highest != null ? getSortOrder(highest) : null;
      return suggestNextSortOrderAfterHighest(value, { min });
    }

    return undefined;
  }, [
    cacheSnapshot.rows,
    cacheSnapshot.total,
    enabled,
    getSortOrder,
    min,
    needsRemote,
    remoteQuery.data?.data,
    remoteQuery.isSuccess,
  ]);

  const isReady = !enabled || suggestedSortOrder !== undefined;

  return {
    suggestedSortOrder,
    isReady,
  };
}