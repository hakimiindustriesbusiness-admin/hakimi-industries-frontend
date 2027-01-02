"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlinePower,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import {
  AdminConfirmMessage,
  AdminConfirmModal,
  AdminModalFilterSelect,
} from "@/components/shared/admin-modal";
import { AdminTable, adminDefaultTimestamps } from "@/components/shared/admin-table";
import type { AdminTableActionCount } from "@/components/shared/admin-table-actions";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { ErrorState } from "@/components/ui/error-state";
import { adminRoutes } from "@/config/admin-routes.config";
import { websiteMediaTableColumns } from "@/features/admin/media-management/website-media/website-media.table-columns";
import { websiteMediaService } from "@/features/admin/media-management/website-media/services/website-media.service";
import type { WebsiteMedia } from "@/features/admin/media-management/website-media/types/website-media.types";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ApiError } from "@/lib/api/api-error";
import { DEFAULT_PAGE, DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import {
  WEBSITE_MEDIA_DISPLAY_TYPES,
  WEBSITE_MEDIA_MODULE_ID,
  WEBSITE_MEDIA_QUERY_KEY,
  WEBSITE_MEDIA_DISPLAY_TYPE_LABELS,
  type WebsiteMediaDisplayType,
  type WebsiteMediaStatus,
} from "@/lib/constants/website-media.constants";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import type { PaginationMeta } from "@/types/api.types";

type ConfirmAction = "deactivate" | "activate" | "delete";
type DisplayTypeFilter = "all" | WebsiteMediaDisplayType;

const DISPLAY_TYPE_FILTER_OPTIONS: { value: DisplayTypeFilter; label: string }[] = [
  { value: "all", label: "All display types" },
  ...WEBSITE_MEDIA_DISPLAY_TYPES.map((value) => ({
    value,
    label: WEBSITE_MEDIA_DISPLAY_TYPE_LABELS[value],
  })),
];

export function WebsiteMediaDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canView, canCreate, canEdit, canDelete, isReady } = useAdminModuleAccess(
    WEBSITE_MEDIA_MODULE_ID
  );
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();

  const [displayTypeFilter, setDisplayTypeFilter] = useState<DisplayTypeFilter>("all");
  const [draftDisplayTypeFilter, setDraftDisplayTypeFilter] = useState<DisplayTypeFilter>("all");

  const [confirmRow, setConfirmRow] = useState<{
    row: WebsiteMedia;
    action: ConfirmAction;
  } | null>(null);

  const tableColumns = useMemo(() => websiteMediaTableColumns(), []);
  const extraActiveFilterCount = displayTypeFilter !== "all" ? 1 : 0;

  const listQuery = useQuery({
    queryKey: [
      WEBSITE_MEDIA_QUERY_KEY,
      page,
      search,
      statusFilter,
      displayTypeFilter,
    ],
    queryFn: () =>
      websiteMediaService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        status: statusFilter === "all" ? undefined : (statusFilter as WebsiteMediaStatus),
        displayType: displayTypeFilter === "all" ? undefined : displayTypeFilter,
        sortBy: "updatedAt",
        sortOrder: "desc",
      }),
    enabled: canView,
  });

  const invalidateList = () => {
    void queryClient.invalidateQueries({ queryKey: [WEBSITE_MEDIA_QUERY_KEY] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: WebsiteMediaStatus }) =>
      websiteMediaService.setStatus(id, status),
    onSuccess: () => {
      invalidateList();
      setConfirmRow(null);
      toastSuccess("Website media status updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to update status."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteMediaService.remove(id),
    onSuccess: () => {
      invalidateList();
      setConfirmRow(null);
      toastSuccess("Website media deleted.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to delete website media."),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load website media."
        : null;

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const nameHighlight = (
      <span className="admin-modal-confirm-message-action">{confirmRow.row.pageName}</span>
    );
    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate website media?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be marked inactive.</>,
        };
      case "activate":
        return {
          title: "Activate website media?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be active again.</>,
        };
      case "delete":
        return {
          title: "Delete website media?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {nameHighlight} will be removed from the admin listing. You can restore it later if
              needed.
            </>
          ),
        };
    }
  }, [confirmRow]);

  const confirmAction = () => {
    if (!confirmRow) return;
    const { row, action } = confirmRow;
    if (action === "delete") {
      deleteMutation.mutate(row._id);
      return;
    }
    statusMutation.mutate({
      id: row._id,
      status: action === "activate" ? "active" : "inactive",
    });
  };

  const isFiltered = Boolean(search) || statusFilter !== "all" || extraActiveFilterCount > 0;
  const isFilteredEmpty = isFiltered && rows.length === 0 && !listQuery.isLoading;

  const actionCount = Math.max(
    3,
    1 + (canEdit ? 2 : 0) + (canDelete ? 1 : 0)
  ) as AdminTableActionCount;

  if (isReady && !canView) {
    return (
      <div className="admin-list-page">
        <ErrorState
          title="Access restricted"
          message="You do not have permission to view website media."
        />
      </div>
    );
  }

  return (
    <AdminResourceList
      title="Website Media"
      create={
        canCreate
          ? {
              label: "Add website media",
              onClick: () => router.push(adminRoutes.websiteMediaNew),
            }
          : undefined
      }
      search={{
        placeholder: "Search by page name or slug",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        filterExtension: (
          <AdminModalFilterSelect
            label="Display type"
            value={draftDisplayTypeFilter}
            options={DISPLAY_TYPE_FILTER_OPTIONS}
            onChange={setDraftDisplayTypeFilter}
          />
        ),
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftDisplayTypeFilter(displayTypeFilter);
        },
        onAfterFilterApply: () => {
          setDisplayTypeFilter(draftDisplayTypeFilter);
          setPage(DEFAULT_PAGE);
        },
        onFilterReset: () => {
          setDisplayTypeFilter("all");
          setDraftDisplayTypeFilter("all");
          setPage(DEFAULT_PAGE);
        },
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isFilteredEmpty ? "No pages match your search" : "No website media yet",
        description: isFilteredEmpty
          ? "Try another keyword or adjust filters."
          : "Use Add website media to configure your first page.",
        showCreateAction: canCreate,
      }}
      pagination={pagination}
      onPageChange={setPage}
      dialogs={
        <AdminConfirmModal
          open={!!confirmRow}
          onOpenChange={(open) => !open && setConfirmRow(null)}
          title={confirmCopy?.title ?? "Confirm action"}
          headerIcon={confirmCopy?.headerIcon}
          onCancel={() => setConfirmRow(null)}
          onConfirm={confirmAction}
          confirmLabel={confirmCopy?.confirmLabel ?? "Confirm"}
          confirmVariant={
            confirmRow?.action === "deactivate" || confirmRow?.action === "delete"
              ? "danger"
              : "primary"
          }
          isLoading={statusMutation.isPending || deleteMutation.isPending}
        >
          {confirmCopy ? (
            <AdminConfirmMessage lead={confirmCopy.lead} />
          ) : null}
        </AdminConfirmModal>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(row) => row._id}
        columns={tableColumns}
        tableClassName="admin-table--website-media"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View website media"
                onClick={() => router.push(adminRoutes.websiteMediaView(row._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              {canEdit ? (
                <>
                  <AdminTableIconButton
                    label="Edit website media"
                    onClick={() => router.push(adminRoutes.websiteMediaEdit(row._id))}
                  >
                    <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminTableIconButton>
                  <AdminTableIconButton
                    label={
                      row.status === "active" ? "Deactivate website media" : "Activate website media"
                    }
                    tone={row.status === "active" ? "danger" : "success"}
                    onClick={() =>
                      setConfirmRow({
                        row,
                        action: row.status === "active" ? "deactivate" : "activate",
                      })
                    }
                  >
                    {row.status === "active" ? (
                      <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                    ) : (
                      <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                    )}
                  </AdminTableIconButton>
                </>
              ) : null}
              {canDelete ? (
                <AdminTableIconButton
                  label="Delete website media"
                  tone="danger"
                  onClick={() => setConfirmRow({ row, action: "delete" })}
                >
                  <HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </AdminTableIconButton>
              ) : null}
            </>
          ),
        }}
      />
    </AdminResourceList>
  );
}