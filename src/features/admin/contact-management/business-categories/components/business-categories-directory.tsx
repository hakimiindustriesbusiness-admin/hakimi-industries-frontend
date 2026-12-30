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
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTable, adminDefaultTimestamps } from "@/components/shared/admin-table";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { businessCategoriesTableColumns } from "@/features/admin/contact-management/business-categories/business-categories.table-columns";
import { businessCategoriesService } from "@/features/admin/contact-management/business-categories/services/business-categories.service";
import type { BusinessCategory } from "@/features/admin/contact-management/business-categories/types/business-category.types";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import {
  BUSINESS_CATEGORIES_MODULE_ID,
  BUSINESS_CATEGORIES_QUERY_KEY,
} from "@/lib/constants/business-categories.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ErrorState } from "@/components/ui/error-state";
import type { PaginationMeta } from "@/types/api.types";
import type { AdminTableActionCount } from "@/components/shared/admin-table-actions";

type ConfirmAction = "deactivate" | "activate" | "delete";

export function BusinessCategoriesDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canView, canCreate, canEdit, canDelete, isReady } = useAdminModuleAccess(
    BUSINESS_CATEGORIES_MODULE_ID
  );
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();

  const [confirmRow, setConfirmRow] = useState<{
    row: BusinessCategory;
    action: ConfirmAction;
  } | null>(null);

  const tableColumns = useMemo(() => businessCategoriesTableColumns(), []);

  const listQuery = useQuery({
    queryKey: [BUSINESS_CATEGORIES_QUERY_KEY, page, search, statusFilter],
    queryFn: () =>
      businessCategoriesService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        sort: "sortOrder",
        order: "asc",
        status:
          statusFilter === "all"
            ? undefined
            : statusFilter === "active"
              ? "active"
              : "inactive",
      }),
    enabled: canView,
  });

  const invalidateList = () => {
    void queryClient.invalidateQueries({ queryKey: [BUSINESS_CATEGORIES_QUERY_KEY] });
  };

  const statusMutation = useMutation({
    mutationFn: ({
      categoryId,
      status,
    }: {
      categoryId: string;
      status: "active" | "inactive";
    }) => businessCategoriesService.setStatus(categoryId, status),
    onSuccess: () => {
      invalidateList();
      setConfirmRow(null);
      toastSuccess("Business category status updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to update status."),
  });

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => businessCategoriesService.remove(categoryId),
    onSuccess: () => {
      invalidateList();
      setConfirmRow(null);
      toastSuccess("Business category deleted.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to delete business category."),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load business categories."
        : null;

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const nameHighlight = (
      <span className="admin-modal-confirm-message-action">{confirmRow.row.name}</span>
    );

    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate business category?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {nameHighlight} will be marked inactive. Existing business contacts are not removed.
            </>
          ),
        };
      case "activate":
        return {
          title: "Activate business category?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be available for business contacts again.</>,
        };
      case "delete":
        return {
          title: "Delete business category?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {nameHighlight} will be soft-deleted from the admin. This cannot be undone from the
              listing.
            </>
          ),
          detail:
            "If this category is used by business contacts, deletion may be blocked by the server.",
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
      categoryId: row._id,
      status: action === "activate" ? "active" : "inactive",
    });
  };

  const isSearchEmpty = Boolean(search) && rows.length === 0 && !listQuery.isLoading;

  const actionCount = (1 +
    (canEdit ? 2 : 0) +
    (canDelete ? 1 : 0)) as AdminTableActionCount;

  if (isReady && !canView) {
    return (
      <div className="admin-list-page">
        <ErrorState
          title="Access restricted"
          message="You do not have permission to view business categories."
        />
      </div>
    );
  }

  return (
    <AdminResourceList
      title="Business Categories"
      description="Manage classifications of businesses associated with Hakimi Industries."
      create={
        canCreate
          ? {
              label: "Add Business Category",
              onClick: () => router.push(adminRoutes.businessCategoryNew),
            }
          : undefined
      }
      search={{
        placeholder: "Search by name, code, or description",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isSearchEmpty ? "No categories match your search" : "No business categories yet",
        description: isSearchEmpty
          ? "Try another keyword or clear filters."
          : "Add categories to classify business contacts.",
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
            <AdminConfirmMessage lead={confirmCopy.lead} detail={confirmCopy.detail} />
          ) : null}
        </AdminConfirmModal>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(row) => row._id}
        columns={tableColumns}
        tableClassName="admin-table--business-categories"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View business category"
                onClick={() => router.push(adminRoutes.businessCategoryView(row._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              {canEdit ? (
                <AdminTableIconButton
                  label="Edit business category"
                  onClick={() => router.push(adminRoutes.businessCategoryEdit(row._id))}
                >
                  <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </AdminTableIconButton>
              ) : null}
              {canEdit ? (
                <AdminTableIconButton
                  label={
                    row.status === "active"
                      ? "Deactivate business category"
                      : "Activate business category"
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
              ) : null}
              {canDelete ? (
                <AdminTableIconButton
                  label="Delete business category"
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