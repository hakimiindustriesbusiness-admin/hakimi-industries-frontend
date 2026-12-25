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
import { SUBCATEGORIES_TABLE_COLUMNS } from "@/features/admin/products/categories/subcategories.table-columns";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminModalFilterMultiSelect } from "@/components/shared/admin-modal-filter-multi-select";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import type { PaginationMeta } from "@/types/api.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import type { PublicCategoryDetail } from "@/features/admin/products/categories/types/category.types";

type ConfirmAction = "deactivate" | "activate" | "delete";

export function SubcategoriesDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();
  const [parentFilterIds, setParentFilterIds] = useState<string[]>([]);
  const [draftParentFilterIds, setDraftParentFilterIds] = useState<string[]>([]);
  const [confirmRow, setConfirmRow] = useState<{
    category: PublicCategoryDetail;
    action: ConfirmAction;
  } | null>(null);

  const mainCategoriesQuery = useQuery({
    queryKey: ["categories", "main-options"],
    queryFn: () =>
      categoriesService.list({
        level: "main",
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
  });

  const parentOptions = mainCategoriesQuery.data?.data ?? [];

  const listQuery = useQuery({
    queryKey: ["categories", "sub", page, search, statusFilter, parentFilterIds],
    queryFn: () =>
      categoriesService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        level: "subcategory",
        search: search || undefined,
        parentIds: parentFilterIds.length > 0 ? parentFilterIds : undefined,
        sort: "sortOrder",
        order: "asc",
        isActive:
          statusFilter === "all" ? undefined : statusFilter === "active" ? true : false,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ categoryId, isActive }: { categoryId: string; isActive: boolean }) =>
      categoriesService.setStatus(categoryId, isActive),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      setConfirmRow(null);
      toastSuccess("Subcategory status updated.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => categoriesService.remove(categoryId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      setConfirmRow(null);
      toastSuccess("Subcategory deleted.");
    },
  });

  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const rows = listQuery.data?.data ?? [];

  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load subcategories."
        : null;

  const categoryFilterOptions = useMemo(
    () => parentOptions.map((option) => ({ value: option._id, label: option.name })),
    [parentOptions]
  );

  const confirmAction = () => {
    if (!confirmRow) return;
    if (confirmRow.action === "delete") {
      deleteMutation.mutate(confirmRow.category._id);
      return;
    }
    statusMutation.mutate({
      categoryId: confirmRow.category._id,
      isActive: confirmRow.action === "activate",
    });
  };

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const nameHighlight = (
      <span className="admin-modal-confirm-message-action">{confirmRow.category.name}</span>
    );

    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate subcategory?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be hidden while inactive.</>,
        };
      case "activate":
        return {
          title: "Activate subcategory?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be visible again when active.</>,
        };
      case "delete":
        return {
          title: "Delete subcategory?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be permanently removed. This can&apos;t be undone.</>,
        };
    }
  }, [confirmRow]);

  return (
    <AdminResourceList
      title="Sub categories"
      description="Manage subcategories under main product categories."
      create={{
        label: "Create subcategory",
        onClick: () =>
          router.push(`${adminRoutes.productSubCategoryNew}?reset=${Date.now()}`),
      }}
      search={{
        placeholder: "Search by name or code",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        filterExtension: (
          <AdminModalFilterMultiSelect
            label="Category"
            values={draftParentFilterIds}
            options={categoryFilterOptions}
            emptySummary="All"
            onChange={setDraftParentFilterIds}
          />
        ),
        extraActiveFilterCount: parentFilterIds.length > 0 ? 1 : 0,
        onBeforeFilterOpen: () => setDraftParentFilterIds(parentFilterIds),
        onAfterFilterApply: () => {
          setParentFilterIds(draftParentFilterIds);
          setPage(1);
        },
        onFilterReset: () => setDraftParentFilterIds([]),
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={rows.length === 0}
      empty={{
        title: "No subcategories found",
        description: "Try adjusting search or filters, or create a new subcategory.",
      }}
      pagination={pagination ?? null}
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
          {confirmCopy ? <AdminConfirmMessage lead={confirmCopy.lead} /> : null}
        </AdminConfirmModal>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(category) => category._id}
        columns={SUBCATEGORIES_TABLE_COLUMNS}
        tableClassName="admin-table--subcategories"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount: 4,
          render: (category) => (
            <>
              <AdminTableIconButton
                label="View subcategory"
                onClick={() => router.push(adminRoutes.productSubCategoryView(category._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Edit subcategory"
                onClick={() => router.push(adminRoutes.productSubCategoryEdit(category._id))}
              >
                <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label={category.isActive ? "Deactivate subcategory" : "Activate subcategory"}
                tone={category.isActive ? "danger" : "success"}
                onClick={() =>
                  setConfirmRow({
                    category,
                    action: category.isActive ? "deactivate" : "activate",
                  })
                }
              >
                {category.isActive ? (
                  <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                ) : (
                  <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                )}
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Delete subcategory"
                tone="danger"
                onClick={() => setConfirmRow({ category, action: "delete" })}
              >
                <HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
            </>
          ),
        }}
      />
    </AdminResourceList>
  );
}