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
import { specificationTableColumns } from "@/features/admin/products/specifications/specifications.table-columns";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminModalFilterMultiSelect } from "@/components/shared/admin-modal-filter-multi-select";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import type { PaginationMeta } from "@/types/api.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { productSpecificationsService } from "@/features/admin/products/specifications/services/product-specifications.service";
import type { ProductSpecification } from "@/features/admin/products/specifications/types/product-specification.types";

type ConfirmAction = "deactivate" | "activate" | "delete";

export function SpecificationsDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();
  const [categoryFilterIds, setCategoryFilterIds] = useState<string[]>([]);
  const [draftCategoryFilterIds, setDraftCategoryFilterIds] = useState<string[]>([]);
  const [confirmRow, setConfirmRow] = useState<{
    row: ProductSpecification;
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

  const subcategoriesQuery = useQuery({
    queryKey: ["categories", "sub-options"],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        perPage: 200,
        sort: "name",
        order: "asc",
      }),
  });

  const mainCategories = mainCategoriesQuery.data?.data ?? [];
  const subcategories = subcategoriesQuery.data?.data ?? [];

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const category of mainCategories) {
      map.set(category._id, category.name);
    }
    for (const subcategory of subcategories) {
      if (subcategory.parent?._id) {
        map.set(subcategory.parent._id, subcategory.parent.name);
      }
    }
    return map;
  }, [mainCategories, subcategories]);

  const subcategoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const subcategory of subcategories) {
      map.set(subcategory._id, subcategory.name);
    }
    return map;
  }, [subcategories]);

  const tableColumns = useMemo(
    () => specificationTableColumns({ categoryNameById, subcategoryNameById }),
    [categoryNameById, subcategoryNameById],
  );

  const listCategoryId = categoryFilterIds.length === 1 ? categoryFilterIds[0] : undefined;

  const listQuery = useQuery({
    queryKey: ["product-specifications", page, search, statusFilter, categoryFilterIds],
    queryFn: () =>
      productSpecificationsService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        categoryId: listCategoryId,
        sort: "updatedAt",
        order: "desc",
        status:
          statusFilter === "all"
            ? undefined
            : statusFilter === "active"
              ? "active"
              : "inactive",
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      specificationId,
      status,
    }: {
      specificationId: string;
      status: "active" | "inactive";
    }) => productSpecificationsService.setStatus(specificationId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-specifications"] });
      setConfirmRow(null);
      toastSuccess("Specification status updated.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (specificationId: string) => productSpecificationsService.remove(specificationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-specifications"] });
      setConfirmRow(null);
      toastSuccess("Specification configuration deleted.");
    },
  });

  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const rows = listQuery.data?.data ?? [];

  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load product specifications."
        : null;

  const categoryFilterOptions = useMemo(
    () => mainCategories.map((category) => ({ value: category._id, label: category.name })),
    [mainCategories]
  );

  const confirmAction = () => {
    if (!confirmRow) return;
    if (confirmRow.action === "delete") {
      deleteMutation.mutate(confirmRow.row._id);
      return;
    }
    statusMutation.mutate({
      specificationId: confirmRow.row._id,
      status: confirmRow.action === "activate" ? "active" : "inactive",
    });
  };

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const name =
      confirmRow.row.subcategory?.name ??
      subcategoryNameById.get(confirmRow.row.subcategoryId) ??
      "this subcategory";
    const nameHighlight = <span className="admin-modal-confirm-message-action">{name}</span>;

    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate specifications?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} specifications will be inactive.</>,
        };
      case "activate":
        return {
          title: "Activate specifications?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} specifications will be active again.</>,
        };
      case "delete":
        return {
          title: "Delete specifications?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {nameHighlight} configuration will be removed. This cannot be undone from the admin.
            </>
          ),
        };
    }
  }, [confirmRow, subcategoryNameById]);

  const isSearchEmpty = Boolean(search) && rows.length === 0 && !listQuery.isLoading;

  return (
    <AdminResourceList
      title="Product Specifications"
      description="Manage configurable specifications for each product subcategory."
      create={{
        label: "Add specifications",
        onClick: () => router.push(`${adminRoutes.productSpecificationNew}?reset=${Date.now()}`),
      }}
      search={{
        placeholder: "Search by subcategory name",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        filterExtension: (
          <AdminModalFilterMultiSelect
            label="Main category"
            options={categoryFilterOptions}
            values={draftCategoryFilterIds}
            onChange={setDraftCategoryFilterIds}
          />
        ),
        extraActiveFilterCount: categoryFilterIds.length > 0 ? 1 : 0,
        onBeforeFilterOpen: () => setDraftCategoryFilterIds(categoryFilterIds),
        onAfterFilterApply: () => setCategoryFilterIds(draftCategoryFilterIds),
        onFilterReset: () => {
          setCategoryFilterIds([]);
          setDraftCategoryFilterIds([]);
        },
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isSearchEmpty ? "No specifications match your search" : "No specifications yet",
        description: isSearchEmpty
          ? "Try a different subcategory name or clear filters."
          : "Add specification fields for a subcategory to power future product variants.",
        showCreateAction: true,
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
          {confirmCopy ? <AdminConfirmMessage lead={confirmCopy.lead} /> : null}
        </AdminConfirmModal>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(row) => row._id}
        columns={tableColumns}
        tableClassName="admin-table--specifications"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount: 4,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View details"
                onClick={() => router.push(adminRoutes.productSpecificationView(row._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Edit specifications"
                onClick={() => router.push(adminRoutes.productSpecificationEdit(row._id))}
              >
                <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label={
                  row.status === "active"
                    ? "Deactivate specifications"
                    : "Activate specifications"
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
                label="Delete specifications"
                tone="danger"
                onClick={() => setConfirmRow({ row, action: "delete" })}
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