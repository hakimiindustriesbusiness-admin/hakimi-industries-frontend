"use client";

import type { ReactNode } from "react";
import { HiOutlinePlus } from "react-icons/hi2";
import { AdminListPage } from "@/components/shared/admin-list-page";
import { AdminListPrimaryAction } from "@/components/shared/admin-list-primary-action";
import { AdminListTablePanel } from "@/components/shared/admin-list-table-panel";
import { AdminListToolbar } from "@/components/shared/admin-list-toolbar";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import type { ActiveStatusFilter } from "@/lib/constants/list-filters.constants";
import type { PaginationMeta } from "@/types/api.types";

export interface AdminListCreateAction {
  label: string;
  onClick: () => void;
}

export interface AdminListSearchProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  statusFilter?: ActiveStatusFilter;
  onStatusFilterChange?: (value: ActiveStatusFilter) => void;
  showStatusFilter?: boolean;
  filterExtension?: ReactNode;
  extraActiveFilterCount?: number;
  onBeforeFilterOpen?: () => void;
  onAfterFilterApply?: () => void;
  onFilterReset?: () => void;
}

export interface AdminListEmptyState {
  title: string;
  description?: string;
  /** Repeat the header create button in the empty state (default true when `create` is set). */
  showCreateAction?: boolean;
}

export interface AdminResourceListProps {
  title: string;
  description?: string;
  create?: AdminListCreateAction;
  search?: AdminListSearchProps;
  notices?: ReactNode;
  isLoading: boolean;
  errorMessage?: string | null;
  isEmpty: boolean;
  empty: AdminListEmptyState;
  pagination?: PaginationMeta | null;
  onPageChange?: (page: number) => void;
  skeletonRows?: number;
  children: ReactNode;
  dialogs?: ReactNode;
}

function AdminListCreateButton({ label, onClick }: AdminListCreateAction) {
  return (
    <AdminListPrimaryAction onClick={onClick}>
      <HiOutlinePlus className="h-4 w-4 shrink-0" aria-hidden />
      {label}
    </AdminListPrimaryAction>
  );
}

function AdminListLoadingSkeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-11 w-full" />
      ))}
    </div>
  );
}

/** Standard admin listing shell: header, create, search/filter, table panel, pagination, empty/error/loading. */
export function AdminResourceList({
  title,
  description,
  create,
  search,
  notices,
  isLoading,
  errorMessage,
  isEmpty,
  empty,
  pagination,
  onPageChange,
  skeletonRows = 3,
  children,
  dialogs,
}: AdminResourceListProps) {
  const showEmptyCreate = empty.showCreateAction ?? Boolean(create);
  const toolbar =
    search != null ? (
      <AdminListToolbar
        searchPlaceholder={search.placeholder}
        searchValue={search.value}
        onSearchChange={search.onChange}
        statusFilter={search.statusFilter}
        onStatusFilterChange={search.onStatusFilterChange}
        showStatusFilter={search.showStatusFilter}
        filterExtension={search.filterExtension}
        extraActiveFilterCount={search.extraActiveFilterCount}
        onBeforeFilterOpen={search.onBeforeFilterOpen}
        onAfterFilterApply={search.onAfterFilterApply}
        onFilterReset={search.onFilterReset}
      />
    ) : undefined;

  return (
    <AdminListPage
      title={title}
      description={description}
      actions={create ? <AdminListCreateButton {...create} /> : undefined}
      toolbar={toolbar}
    >
      {notices}

      {isLoading && <AdminListLoadingSkeleton rows={skeletonRows} />}

      {!isLoading && errorMessage && <ErrorState message={errorMessage} />}

      {!isLoading && !errorMessage && isEmpty && (
        <EmptyState
          title={empty.title}
          description={empty.description}
          action={
            showEmptyCreate && create ? <AdminListCreateButton {...create} /> : undefined
          }
        />
      )}

      {!isLoading && !errorMessage && !isEmpty && (
        <AdminListTablePanel>
          {children}
          {pagination && onPageChange ? (
            <div className="admin-list-table-footer">
              <Pagination meta={pagination} onPageChange={onPageChange} />
            </div>
          ) : null}
        </AdminListTablePanel>
      )}

      {dialogs}
    </AdminListPage>
  );
}