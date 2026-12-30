import {
  ADMIN_SORT_ORDER_MAX,
  ADMIN_SORT_ORDER_MIN_ONE,
} from "@/lib/constants/admin-sort-order.constants";

export { ADMIN_SORT_ORDER_MAX, ADMIN_SORT_ORDER_MIN_ONE, ADMIN_SORT_ORDER_MIN_ZERO } from "@/lib/constants/admin-sort-order.constants";

export function maxSortOrder(values: Iterable<number | null | undefined>): number | null {
  let max: number | null = null;
  for (const raw of values) {
    if (typeof raw === "number" && Number.isFinite(raw)) {
      max = max === null ? raw : Math.max(max, raw);
    }
  }
  return max;
}

export interface SuggestNextSortOrderOptions {
  min?: number;
  max?: number;
}

/** Next sort order after the highest existing value (or `min` when the list is empty). */
export function suggestNextSortOrder(
  values: Iterable<number | null | undefined>,
  options?: SuggestNextSortOrderOptions
): number {
  const min = options?.min ?? ADMIN_SORT_ORDER_MIN_ONE;
  const max = options?.max ?? ADMIN_SORT_ORDER_MAX;
  const currentMax = maxSortOrder(values);
  if (currentMax === null) {
    return min;
  }
  return Math.min(Math.max(currentMax + 1, min), max);
}

/** Next sort order when the API returns only the row with the highest sort order (page 1, sort desc). */
export function suggestNextSortOrderAfterHighest(
  highest: number | null | undefined,
  options?: SuggestNextSortOrderOptions
): number {
  if (typeof highest !== "number" || !Number.isFinite(highest)) {
    return options?.min ?? ADMIN_SORT_ORDER_MIN_ONE;
  }
  return suggestNextSortOrder([highest], options);
}

export function bumpSortOrderUp(
  current: number,
  options?: { min?: number; max?: number }
): number {
  const min = options?.min ?? ADMIN_SORT_ORDER_MIN_ONE;
  const max = options?.max ?? ADMIN_SORT_ORDER_MAX;
  const safe = Number.isFinite(current) ? current : min;
  return Math.min(safe + 1, max);
}

export function bumpSortOrderDown(
  current: number,
  options?: { min?: number; max?: number }
): number {
  const min = options?.min ?? ADMIN_SORT_ORDER_MIN_ONE;
  const safe = Number.isFinite(current) ? current : min;
  return Math.max(safe - 1, min);
}

export function coerceSortOrderAtLeast(
  value: number | null | undefined,
  min: number = ADMIN_SORT_ORDER_MIN_ONE
): number {
  if (typeof value === "number" && Number.isFinite(value) && value >= min) {
    return value;
  }
  return min;
}