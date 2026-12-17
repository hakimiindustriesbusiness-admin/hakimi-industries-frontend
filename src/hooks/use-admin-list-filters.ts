"use client";

import { useState } from "react";
import { DEFAULT_PAGE } from "@/lib/constants/api.constants";
import type { ActiveStatusFilter } from "@/lib/constants/list-filters.constants";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

/** Shared page + debounced search + optional status filter for paginated admin lists. */
export function useAdminListFilters(initialStatus: ActiveStatusFilter = "all") {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 350, () => setPage(DEFAULT_PAGE));
  const search = debouncedSearch.trim();
  const [statusFilter, setStatusFilterState] = useState<ActiveStatusFilter>(initialStatus);

  const setStatusFilter = (value: ActiveStatusFilter) => {
    setStatusFilterState(value);
    setPage(DEFAULT_PAGE);
  };

  return {
    page,
    setPage,
    searchInput,
    setSearchInput,
    search,
    statusFilter,
    setStatusFilter,
  };
}