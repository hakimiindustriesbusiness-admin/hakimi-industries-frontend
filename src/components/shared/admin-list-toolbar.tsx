"use client";

import { useState } from "react";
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
  className?: string;
}

function statusFilterLabel(value: ActiveStatusFilter): string {
  return ACTIVE_STATUS_FILTER_OPTIONS.find((o) => o.value === value)?.label ?? "All";
}

export function AdminListToolbar({
  searchPlaceholder = "Search…",
  searchValue,
  onSearchChange,
  statusFilter = "all",
  onStatusFilterChange,
  showStatusFilter = true,
  className,
}: AdminListToolbarProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState(statusFilter);

  const openFilterDialog = () => {
    setDraftStatus(statusFilter);
    setFilterOpen(true);
  };

  const applyFilters = () => {
    onStatusFilterChange?.(draftStatus);
    setFilterOpen(false);
  };

  const filterActive = statusFilter !== "all";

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

        {showStatusFilter && onStatusFilterChange && (
          <button
            type="button"
            className={cn("admin-list-filter-btn", filterActive && "admin-list-filter-btn--active")}
            onClick={openFilterDialog}
            aria-label={filterActive ? `Filter: ${statusFilterLabel(statusFilter)}` : "Filter"}
            aria-haspopup="dialog"
            aria-expanded={filterOpen}
          >
            <HiOutlineFunnel className="admin-list-filter-btn-icon" aria-hidden />
            <span className="admin-list-filter-btn-text">Filter</span>
            {filterActive && (
              <span className="admin-list-filter-btn-badge">{statusFilterLabel(statusFilter)}</span>
            )}
          </button>
        )}
      </div>

      {showStatusFilter && onStatusFilterChange && (
        <AdminFiltersModal
          open={filterOpen}
          onOpenChange={setFilterOpen}
          onApply={applyFilters}
          headerIcon={<HiOutlineFunnel className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
        >
          <AdminModalFilterSelect
            label="Status"
            value={draftStatus}
            options={ACTIVE_STATUS_FILTER_OPTIONS}
            onChange={setDraftStatus}
          />
        </AdminFiltersModal>
      )}
    </>
  );
}