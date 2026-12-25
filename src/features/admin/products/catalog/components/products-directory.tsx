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
import { productsTableColumns } from "@/features/admin/products/catalog/products.table-columns";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminModalFilterMultiSelect } from "@/components/shared/admin-modal-filter-multi-select";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import type { PaginationMeta } from "@/types/api.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import type { AdminProduct } from "@/features/admin/products/catalog/types/product.types";

type ConfirmAction = "deactivate" | "activate" | "delete";

export function ProductsDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();
  const [categoryFilterIds, setCategoryFilterIds] = useState<string[]>([]);
  const [draftCategoryFilterIds, setDraftCategoryFilterIds] = useState<string[]>([]);
  const [subcategoryFilterIds, setSubcategoryFilterIds] = useState<string[]>([]);
  const [draftSubcategoryFilterIds, setDraftSubcategoryFilterIds] = useState<string[]>([]);
  const [confirmRow, setConfirmRow] = useState<{
    product: AdminProduct;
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
      }),
  });

  const subcategoriesQuery = useQuery({
    queryKey: ["categories", "sub-options"],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        perPage: 100,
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
    return map;
  }, [mainCategories]);

  const subcategoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const subcategory of subcategories) {
      map.set(subcategory._id, subcategory.name);
    }
    return map;
  }, [subcategories]);

  const tableColumns = useMemo(
    () => productsTableColumns({ categoryNameById, subcategoryNameById }),
    [categoryNameById, subcategoryNameById],
  );

  const listCategoryId = categoryFilterIds.length === 1 ? categoryFilterIds[0] : undefined;
  const listSubcategoryId =
    subcategoryFilterIds.length === 1 ? subcategoryFilterIds[0] : undefined;

  const listQuery = useQuery({
    queryKey: [
      "products",
      page,
      search,
      statusFilter,
      categoryFilterIds,
      subcategoryFilterIds,
    ],
    queryFn: () =>
      productsService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        categoryId: listCategoryId,
        subcategoryId: listSubcategoryId,
        sort: "sortOrder",
        order: "asc",
        status:
          statusFilter === "all"
            ? undefined
            : statusFilter === "active"
              ? "active"
              : "inactive",
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ productId, status }: { productId: string; status: "active" | "inactive" }) =>
      productsService.setStatus(productId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      setConfirmRow(null);
      toastSuccess("Product status updated.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (productId: string) => productsService.remove(productId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      setConfirmRow(null);
      toastSuccess("Product deleted.");
    },
  });

  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const rows = listQuery.data?.data ?? [];

  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load products."
        : null;

  const categoryFilterOptions = useMemo(
    () => mainCategories.map((category) => ({ value: category._id, label: category.name })),
    [mainCategories]
  );

  const subcategoryFilterOptions = useMemo(
    () => subcategories.map((subcategory) => ({ value: subcategory._id, label: subcategory.name })),
    [subcategories]
  );

  const extraActiveFilterCount =
    (categoryFilterIds.length > 0 ? 1 : 0) + (subcategoryFilterIds.length > 0 ? 1 : 0);

  const confirmAction = () => {
    if (!confirmRow) return;
    if (confirmRow.action === "delete") {
      deleteMutation.mutate(confirmRow.product._id);
      return;
    }
    statusMutation.mutate({
      productId: confirmRow.product._id,
      status: confirmRow.action === "activate" ? "active" : "inactive",
    });
  };

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const nameHighlight = (
      <span className="admin-modal-confirm-message-action">{confirmRow.product.name}</span>
    );

    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate product?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be hidden from the public catalog while inactive.</>,
        };
      case "activate":
        return {
          title: "Activate product?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be visible again when active.</>,
        };
      case "delete":
        return {
          title: "Delete product?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{nameHighlight} will be permanently removed.</>,
        };
    }
  }, [confirmRow]);

  return (
    <AdminResourceList
      title="Products"
      description="Manage products, media, SEO, and storefront visibility."
      create={{
        label: "Create product",
        onClick: () =>
          router.push(`${adminRoutes.productNew}?reset=${Date.now()}`),
      }}
      search={{
        placeholder: "Search by name, code, or slug",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftCategoryFilterIds(categoryFilterIds);
          setDraftSubcategoryFilterIds(subcategoryFilterIds);
        },
        onAfterFilterApply: () => {
          setCategoryFilterIds(draftCategoryFilterIds);
          setSubcategoryFilterIds(draftSubcategoryFilterIds);
          setPage(1);
        },
        onFilterReset: () => {
          setDraftCategoryFilterIds([]);
          setDraftSubcategoryFilterIds([]);
          setCategoryFilterIds([]);
          setSubcategoryFilterIds([]);
          setPage(1);
        },
        filterExtension: (
          <>
            <AdminModalFilterMultiSelect
              label="Main category"
              options={categoryFilterOptions}
              values={draftCategoryFilterIds}
              onChange={setDraftCategoryFilterIds}
            />
            <AdminModalFilterMultiSelect
              label="Subcategory"
              options={subcategoryFilterOptions}
              values={draftSubcategoryFilterIds}
              onChange={setDraftSubcategoryFilterIds}
            />
          </>
        ),
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={rows.length === 0}
      empty={{
        title: "No products found",
        description: "Try adjusting search or filters, or create a new product.",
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
        rowKey={(product) => product._id}
        columns={tableColumns}
        tableClassName="admin-table--products"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount: 4,
          render: (product) => (
            <>
              <AdminTableIconButton
                label="View product"
                onClick={() => router.push(adminRoutes.productView(product._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Edit product"
                onClick={() => router.push(adminRoutes.productEdit(product._id))}
              >
                <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label={product.status === "active" ? "Deactivate product" : "Activate product"}
                tone={product.status === "active" ? "danger" : "success"}
                onClick={() =>
                  setConfirmRow({
                    product,
                    action: product.status === "active" ? "deactivate" : "activate",
                  })
                }
              >
                {product.status === "active" ? (
                  <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                ) : (
                  <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                )}
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Delete product"
                tone="danger"
                onClick={() => setConfirmRow({ product, action: "delete" })}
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