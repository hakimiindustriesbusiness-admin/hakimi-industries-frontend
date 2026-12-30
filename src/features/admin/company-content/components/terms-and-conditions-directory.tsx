"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlinePower,
  HiOutlineStar,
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
import { companyContentsService } from "@/features/admin/company-content/services/company-contents.service";
import { termsAndConditionsTableColumns } from "@/features/admin/company-content/terms-and-conditions.table-columns";
import type { CompanyContent } from "@/features/admin/company-content/types/company-content.types";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ApiError } from "@/lib/api/api-error";
import { DEFAULT_PAGE, DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import {
  COMPANY_CONTENTS_MODULE_ID,
  COMPANY_CONTENTS_QUERY_KEY,
  type CompanyContentStatus,
} from "@/lib/constants/company-contents.constants";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import type { PaginationMeta } from "@/types/api.types";

type ConfirmAction = "deactivate" | "activate" | "setDefault" | "delete";
type DefaultFilter = "all" | "default" | "nonDefault";

const DEFAULT_FILTER_OPTIONS: { value: DefaultFilter; label: string }[] = [
  { value: "all", label: "All terms" },
  { value: "default", label: "Default only" },
  { value: "nonDefault", label: "Non-default only" },
];

export function TermsAndConditionsDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canView, canCreate, canEdit, canDelete, isReady } = useAdminModuleAccess(
    COMPANY_CONTENTS_MODULE_ID
  );
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();

  const [defaultFilter, setDefaultFilter] = useState<DefaultFilter>("all");
  const [draftDefaultFilter, setDraftDefaultFilter] = useState<DefaultFilter>("all");

  const [confirmRow, setConfirmRow] = useState<{
    row: CompanyContent;
    action: ConfirmAction;
  } | null>(null);

  const tableColumns = useMemo(() => termsAndConditionsTableColumns(), []);

  const extraActiveFilterCount = defaultFilter !== "all" ? 1 : 0;

  const listQuery = useQuery({
    queryKey: [
      COMPANY_CONTENTS_QUERY_KEY,
      "terms_conditions",
      page,
      search,
      statusFilter,
      defaultFilter,
    ],
    queryFn: () =>
      companyContentsService.list({
        contentType: "terms_conditions",
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        sort: "sortOrder",
        order: "asc",
        status: statusFilter === "all" ? undefined : statusFilter,
        isDefault: defaultFilter === "all" ? undefined : defaultFilter === "default",
      }),
    enabled: canView,
  });

  const invalidateList = () => {
    void queryClient.invalidateQueries({ queryKey: [COMPANY_CONTENTS_QUERY_KEY] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ contentId, status }: { contentId: string; status: CompanyContentStatus }) =>
      companyContentsService.setStatus(contentId, status),
    onSuccess: () => {
      invalidateList();
      setConfirmRow(null);
      toastSuccess("Terms status updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to update status."),
  });

  const defaultMutation = useMutation({
    mutationFn: (contentId: string) => companyContentsService.setDefault(contentId, true),
    onSuccess: () => {
      invalidateList();
      setConfirmRow(null);
      toastSuccess("Default terms updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to set default terms."),
  });

  const deleteMutation = useMutation({
    mutationFn: (contentId: string) => companyContentsService.remove(contentId),
    onSuccess: () => {
      invalidateList();
      setConfirmRow(null);
      toastSuccess("Terms deleted.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to delete terms."),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load terms."
        : null;

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const nameHighlight = (
      <span className="admin-modal-confirm-message-action">{confirmRow.row.title}</span>
    );

    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate terms?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be marked inactive.</>,
        };
      case "activate":
        return {
          title: "Activate terms?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be available for use again.</>,
        };
      case "setDefault":
        return {
          title: "Set as default terms?",
          confirmLabel: "Set default",
          headerIcon: <HiOutlineStar className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will become the default terms set.</>,
          detail: "Any current default for the same modules may be replaced.",
        };
      case "delete":
        return {
          title: "Delete terms?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {nameHighlight} will be soft-deleted from the admin. This cannot be undone from the
              listing.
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
    if (action === "setDefault") {
      defaultMutation.mutate(row._id);
      return;
    }
    statusMutation.mutate({
      contentId: row._id,
      status: action === "activate" ? "active" : "inactive",
    });
  };

  const isFiltered = Boolean(search) || statusFilter !== "all" || extraActiveFilterCount > 0;
  const isFilteredEmpty = isFiltered && rows.length === 0 && !listQuery.isLoading;

  // View + (edit, status, set default) + delete.
  const actionCount = Math.max(
    3,
    1 + (canEdit ? 3 : 0) + (canDelete ? 1 : 0)
  ) as AdminTableActionCount;

  if (isReady && !canView) {
    return (
      <div className="admin-list-page">
        <ErrorState
          title="Access restricted"
          message="You do not have permission to view terms and conditions."
        />
      </div>
    );
  }

  return (
    <AdminResourceList
      title="Terms & Conditions"
      description="Manage terms used on quotations, orders, and invoices."
      create={
        canCreate
          ? {
              label: "Add terms",
              onClick: () => router.push(adminRoutes.termsAndConditionsNew),
            }
          : undefined
      }
      search={{
        placeholder: "Search by title or description",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        filterExtension: (
          <AdminModalFilterSelect
            label="Default"
            value={draftDefaultFilter}
            options={DEFAULT_FILTER_OPTIONS}
            onChange={setDraftDefaultFilter}
          />
        ),
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftDefaultFilter(defaultFilter);
        },
        onAfterFilterApply: () => {
          setDefaultFilter(draftDefaultFilter);
          setPage(DEFAULT_PAGE);
        },
        onFilterReset: () => {
          setDefaultFilter("all");
          setDraftDefaultFilter("all");
          setPage(DEFAULT_PAGE);
        },
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isFilteredEmpty ? "No terms match your search" : "No terms yet",
        description: isFilteredEmpty
          ? "Try another keyword or adjust filters."
          : "Use Add terms to get started.",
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
          isLoading={
            statusMutation.isPending || defaultMutation.isPending || deleteMutation.isPending
          }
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
        tableClassName="admin-table--terms-and-conditions"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View terms"
                onClick={() => router.push(adminRoutes.termsAndConditionsView(row._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              {canEdit ? (
                <>
                  <AdminTableIconButton
                    label="Edit terms"
                    onClick={() => router.push(adminRoutes.termsAndConditionsEdit(row._id))}
                  >
                    <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminTableIconButton>
                  <AdminTableIconButton
                    label={
                      row.status === "active" ? "Deactivate terms" : "Activate terms"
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
                  <AdminTableIconButton
                    label={row.isDefault ? "Already default" : "Set as default"}
                    disabled={row.isDefault}
                    onClick={() => setConfirmRow({ row, action: "setDefault" })}
                  >
                    <HiOutlineStar className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminTableIconButton>
                </>
              ) : null}
              {canDelete ? (
                <AdminTableIconButton
                  label="Delete terms"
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
