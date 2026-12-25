"use client";

import { useState, type ReactNode } from "react";
import { HiOutlineFunnel, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { Input } from "@/components/ui/input";
import {
  AdminFiltersModal,
  AdminModalFilterSelect,
} from "@/components/shared/admin-modal";
import {
  ACTIVE_STATUS_FILTER_OPTIONS,
  type ActiveStatusFilter,
} from "@/lib/constants/list-filters.constants";
import { cn } from "@/lib/utils/cn";

interface AdminListToolbarProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  statusFilter?: ActiveStatusFilter;
  onStatusFilterChange?: (value: ActiveStatusFilter) => void;
  showStatusFilter?: boolean;
  /** Extra fields inside the filter modal (e.g. parent category on subcategory lists). */
  filterExtension?: ReactNode;
  /** Extra active filter groups (e.g. 1 when parent categories are filtered). */
  extraActiveFilterCount?: number;
  onBeforeFilterOpen?: () => void;
  onAfterFilterApply?: () => void;
  onFilterReset?: () => void;
  className?: string;
}

export function AdminListToolbar({
  searchPlaceholder = "Search…",
  searchValue,
  onSearchChange,
  statusFilter = "all",
  onStatusFilterChange,
  showStatusFilter = true,
  filterExtension,
  extraActiveFilterCount = 0,
  onBeforeFilterOpen,
  onAfterFilterApply,
  onFilterReset,
  className,
}: AdminListToolbarProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState(statusFilter);
  const showFilterUi = Boolean((showStatusFilter && onStatusFilterChange) || filterExtension);

  const openFilterDialog = () => {
    setDraftStatus(statusFilter);
    onBeforeFilterOpen?.();
    setFilterOpen(true);
  };

  const applyFilters = () => {
    if (showStatusFilter && onStatusFilterChange) {
      onStatusFilterChange(draftStatus);
    }
    onAfterFilterApply?.();
    setFilterOpen(false);
  };

  const resetFilters = () => {
    setDraftStatus("all");
    onFilterReset?.();
  };

  const appliedFilterCount =
    (statusFilter !== "all" ? 1 : 0) + Math.max(0, extraActiveFilterCount);
  const filterActive = appliedFilterCount > 0;
  const filterBadgeLabel = String(appliedFilterCount);

  return (
    <>
      <div className={cn("admin-list-toolbar", className)}>
        <div className="admin-list-search">
          <Input
            type="text"
            inputMode="search"
            autoComplete="off"
            className="admin-list-search-input"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search"
          />
          <HiOutlineMagnifyingGlass className="admin-list-search-icon" aria-hidden />
        </div>

        {showFilterUi && (
          <button
            type="button"
            className={cn("admin-list-filter-btn", filterActive && "admin-list-filter-btn--active")}
            onClick={openFilterDialog}
            aria-label={filterActive ? `Filter: ${filterBadgeLabel}` : "Filter"}
            aria-haspopup="dialog"
            aria-expanded={filterOpen}
          >
            <HiOutlineFunnel className="admin-list-filter-btn-icon" aria-hidden />
            <span className="admin-list-filter-btn-text">Filter</span>
            {filterActive && (
              <span className="admin-list-filter-btn-badge">{filterBadgeLabel}</span>
            )}
          </button>
        )}
      </div>

      {showFilterUi && (
        <AdminFiltersModal
          open={filterOpen}
          onOpenChange={setFilterOpen}
          onApply={applyFilters}
          onReset={resetFilters}
          headerIcon={<HiOutlineFunnel className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
        >
          {showStatusFilter && onStatusFilterChange ? (
            <AdminModalFilterSelect
              label="Status"
              value={draftStatus}
              options={ACTIVE_STATUS_FILTER_OPTIONS}
              onChange={setDraftStatus}
            />
          ) : null}
          {filterExtension}
        </AdminFiltersModal>
      )}
    </>
  );
}