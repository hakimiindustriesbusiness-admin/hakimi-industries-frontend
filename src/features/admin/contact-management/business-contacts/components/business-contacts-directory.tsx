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
import { businessContactsTableColumns } from "@/features/admin/contact-management/business-contacts/business-contacts.table-columns";
import { businessContactsService } from "@/features/admin/contact-management/business-contacts/services/business-contacts.service";
import type { BusinessContact } from "@/features/admin/contact-management/business-contacts/types/business-contact.types";
import { businessCategoriesService } from "@/features/admin/contact-management/business-categories/services/business-categories.service";
import { DEFAULT_PAGE, DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import {
  BUSINESS_CONTACTS_MODULE_ID,
  BUSINESS_CONTACTS_PER_PAGE_OPTIONS,
  BUSINESS_CONTACTS_QUERY_KEY,
} from "@/lib/constants/business-contacts.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminConfirmMessage, AdminConfirmModal, AdminModalFilterSelect } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ErrorState } from "@/components/ui/error-state";
import type { PaginationMeta } from "@/types/api.types";
import type { AdminTableActionCount } from "@/components/shared/admin-table-actions";

type ConfirmAction = "deactivate" | "activate" | "delete";

type FilterAll = "all";

const ALL: FilterAll = "all";

const PER_PAGE_FILTER_OPTIONS = BUSINESS_CONTACTS_PER_PAGE_OPTIONS.map((value) => ({
  value: String(value),
  label: `${value} per page`,
}));

export function BusinessContactsDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canView, canCreate, canEdit, canDelete, isReady } = useAdminModuleAccess(
    BUSINESS_CONTACTS_MODULE_ID
  );
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();

  const [perPage, setPerPage] = useState<number>(DEFAULT_PER_PAGE);
  const [draftPerPage, setDraftPerPage] = useState(String(DEFAULT_PER_PAGE));
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL);
  const [draftCategoryFilter, setDraftCategoryFilter] = useState<string>(ALL);

  const [confirmRow, setConfirmRow] = useState<{
    row: BusinessContact;
    action: ConfirmAction;
  } | null>(null);

  const tableColumns = useMemo(() => businessContactsTableColumns(), []);

  const activeCategoriesQuery = useQuery({
    queryKey: ["business-categories", "active-filter"],
    queryFn: () => businessCategoriesService.listActive(),
    enabled: canView,
  });

  const categoryFilterOptions = useMemo(() => {
    const rows = activeCategoriesQuery.data?.data ?? [];
    const sorted = [...rows].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
    );
    return [
      { value: ALL, label: "All categories" },
      ...sorted.map((category) => ({ value: category._id, label: category.name })),
    ];
  }, [activeCategoriesQuery.data?.data]);

  const extraActiveFilterCount = useMemo(() => {
    let count = 0;
    if (categoryFilter !== ALL) count += 1;
    if (perPage !== DEFAULT_PER_PAGE) count += 1;
    return count;
  }, [categoryFilter, perPage]);

  const listQuery = useQuery({
    queryKey: [
      BUSINESS_CONTACTS_QUERY_KEY,
      page,
      perPage,
      search,
      statusFilter,
      categoryFilter,
    ],
    queryFn: () =>
      businessContactsService.list({
        page,
        perPage,
        search: search || undefined,
        businessCategoryId: categoryFilter === ALL ? undefined : categoryFilter,
        sort: "createdAt",
        order: "desc",
        status:
          statusFilter === "all"
            ? undefined
            : statusFilter === "active"
              ? "active"
              : "inactive",
      }),
    enabled: canView,
  });

  const statusMutation = useMutation({
    mutationFn: ({
      contactId,
      status,
    }: {
      contactId: string;
      status: "active" | "inactive";
    }) => businessContactsService.setStatus(contactId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [BUSINESS_CONTACTS_QUERY_KEY] });
      setConfirmRow(null);
      toastSuccess("Contact status updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to update status."),
  });

  const deleteMutation = useMutation({
    mutationFn: (contactId: string) => businessContactsService.remove(contactId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [BUSINESS_CONTACTS_QUERY_KEY] });
      setConfirmRow(null);
      toastSuccess("Business contact deleted.");
    },
    onError: (error) =>
      showApiErrorToast(
        error,
        "Unable to delete contact. It may be referenced by enquiries."
      ),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load business contacts."
        : null;

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const nameHighlight = (
      <span className="admin-modal-confirm-message-action">{confirmRow.row.name}</span>
    );

    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate contact?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be marked inactive.</>,
        };
      case "activate":
        return {
          title: "Activate contact?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be active again.</>,
        };
      case "delete":
        return {
          title: "Delete contact?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {nameHighlight} will be soft-deleted and removed from this listing.
            </>
          ),
          detail:
            "If this contact is linked to enquiries, deletion may be blocked by the server.",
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
      contactId: row._id,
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
          message="You do not have permission to view business contacts."
        />
      </div>
    );
  }

  return (
    <AdminResourceList
      title="All Business Contacts"
      description="Manage business contacts and their categories for Hakimi Industries."
      create={
        canCreate
          ? {
              label: "Add Contact",
              onClick: () => router.push(adminRoutes.businessContactNew),
            }
          : undefined
      }
      search={{
        placeholder: "Search by name, code, phone, or email",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        filterExtension: (
          <>
            <AdminModalFilterSelect
              label="Business category"
              value={draftCategoryFilter}
              options={categoryFilterOptions}
              onChange={setDraftCategoryFilter}
            />
            <AdminModalFilterSelect
              label="Page size"
              value={draftPerPage}
              options={PER_PAGE_FILTER_OPTIONS}
              onChange={setDraftPerPage}
            />
          </>
        ),
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftCategoryFilter(categoryFilter);
          setDraftPerPage(String(perPage));
        },
        onAfterFilterApply: () => {
          setCategoryFilter(draftCategoryFilter);
          const nextPerPage = Number(draftPerPage);
          if (
            BUSINESS_CONTACTS_PER_PAGE_OPTIONS.includes(
              nextPerPage as (typeof BUSINESS_CONTACTS_PER_PAGE_OPTIONS)[number]
            )
          ) {
            setPerPage(nextPerPage);
          }
          setPage(DEFAULT_PAGE);
        },
        onFilterReset: () => {
          setCategoryFilter(ALL);
          setDraftCategoryFilter(ALL);
          setPerPage(DEFAULT_PER_PAGE);
          setDraftPerPage(String(DEFAULT_PER_PAGE));
          setPage(DEFAULT_PAGE);
        },
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isSearchEmpty ? "No contacts match your search" : "No business contacts yet",
        description: isSearchEmpty
          ? "Try another keyword or adjust filters."
          : "Add a contact to get started.",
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
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View contact"
                onClick={() => router.push(adminRoutes.businessContactView(row._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              {canEdit ? (
                <AdminTableIconButton
                  label="Edit contact"
                  onClick={() => router.push(adminRoutes.businessContactEdit(row._id))}
                >
                  <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </AdminTableIconButton>
              ) : null}
              {canEdit ? (
                <AdminTableIconButton
                  label={row.status === "active" ? "Deactivate contact" : "Activate contact"}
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
                  label="Delete contact"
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