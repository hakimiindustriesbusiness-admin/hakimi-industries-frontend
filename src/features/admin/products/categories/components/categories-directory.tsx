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
import { CATEGORIES_TABLE_COLUMNS } from "@/features/admin/products/categories/categories.table-columns";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import type { PaginationMeta } from "@/types/api.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import type { PublicCategoryDetail } from "@/features/admin/products/categories/types/category.types";

type ConfirmAction = "deactivate" | "activate" | "delete";

export function CategoriesDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();
  const [confirmRow, setConfirmRow] = useState<{
    category: PublicCategoryDetail;
    action: ConfirmAction;
  } | null>(null);

  const listQuery = useQuery({
    queryKey: ["categories", "main", page, search, statusFilter],
    queryFn: () =>
      categoriesService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        level: "main",
        search: search || undefined,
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
      toastSuccess("Category status updated.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => categoriesService.remove(categoryId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      setConfirmRow(null);
      toastSuccess("Category deleted.");
    },
  });

  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const rows = listQuery.data?.data ?? [];

  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load categories."
        : null;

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
          title: "Deactivate category?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be hidden from public catalog views while inactive.</>,
        };
      case "activate":
        return {
          title: "Activate category?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be visible again when active.</>,
        };
      case "delete":
        return {
          title: "Delete category?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {nameHighlight} will be permanently removed. Subcategories must be removed first.
            </>
          ),
        };
    }
  }, [confirmRow]);

  return (
    <AdminResourceList
      title="Categories"
      description="Manage main product categories, display order, and status."
      create={{
        label: "Create category",
        onClick: () =>
          router.push(`${adminRoutes.productCategoryNew}?reset=${Date.now()}`),
      }}
      search={{
        placeholder: "Search by name or code",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={rows.length === 0}
      empty={{
        title: "No categories found",
        description: "Try adjusting search or filters, or create a new category.",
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
        columns={CATEGORIES_TABLE_COLUMNS}
        tableClassName="admin-table--categories"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount: 4,
          render: (category) => (
            <>
              <AdminTableIconButton
                label="View category"
                onClick={() => router.push(adminRoutes.productCategoryView(category._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Edit category"
                onClick={() => router.push(adminRoutes.productCategoryEdit(category._id))}
              >
                <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label={category.isActive ? "Deactivate category" : "Activate category"}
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
                label="Delete category"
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