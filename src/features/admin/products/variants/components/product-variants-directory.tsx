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
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTable, adminDefaultTimestamps } from "@/components/shared/admin-table";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { variantsTableColumns } from "@/features/admin/products/variants/variants.table-columns";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminModalFilterMultiSelect } from "@/components/shared/admin-modal-filter-multi-select";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { AdminSelect } from "@/components/shared/admin-select";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import type { PaginationMeta } from "@/types/api.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { productVariantsService } from "@/features/admin/products/variants/services/product-variants.service";
import type { ProductVariant } from "@/features/admin/products/variants/types/product-variant.types";
type ConfirmAction = "deactivate" | "activate" | "delete" | "setDefault";

type DefaultVariantFilter = "all" | "yes" | "no";

export function ProductVariantsDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();
  const [categoryFilterIds, setCategoryFilterIds] = useState<string[]>([]);
  const [draftCategoryFilterIds, setDraftCategoryFilterIds] = useState<string[]>([]);
  const [subcategoryFilterIds, setSubcategoryFilterIds] = useState<string[]>([]);
  const [draftSubcategoryFilterIds, setDraftSubcategoryFilterIds] = useState<string[]>([]);
  const [productFilterIds, setProductFilterIds] = useState<string[]>([]);
  const [draftProductFilterIds, setDraftProductFilterIds] = useState<string[]>([]);
  const [defaultFilter, setDefaultFilter] = useState<DefaultVariantFilter>("all");
  const [draftDefaultFilter, setDraftDefaultFilter] = useState<DefaultVariantFilter>("all");
  const [confirmRow, setConfirmRow] = useState<{
    row: ProductVariant;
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

  const productOptionsQuery = useQuery({
    queryKey: ["product-variants", "product-options", "filters"],
    queryFn: () => productVariantsService.listProductOptions({ perPage: 100, page: 1 }),
  });

  const mainCategories = mainCategoriesQuery.data?.data ?? [];
  const subcategories = subcategoriesQuery.data?.data ?? [];
  const productOptions = productOptionsQuery.data?.data ?? [];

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

  const productNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of productOptions) {
      map.set(product._id, product.name);
    }
    return map;
  }, [productOptions]);

  const tableColumns = useMemo(
    () => variantsTableColumns({ categoryNameById, subcategoryNameById, productNameById }),
    [categoryNameById, subcategoryNameById, productNameById]
  );

  const listCategoryId = categoryFilterIds.length === 1 ? categoryFilterIds[0] : undefined;
  const listSubcategoryId =
    subcategoryFilterIds.length === 1 ? subcategoryFilterIds[0] : undefined;
  const listProductId = productFilterIds.length === 1 ? productFilterIds[0] : undefined;

  const listQuery = useQuery({
    queryKey: [
      "product-variants",
      page,
      search,
      statusFilter,
      categoryFilterIds,
      subcategoryFilterIds,
      productFilterIds,
      defaultFilter,
    ],
    queryFn: () =>
      productVariantsService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        categoryId: listCategoryId,
        subcategoryId: listSubcategoryId,
        productId: listProductId,
        isDefault:
          defaultFilter === "all" ? undefined : defaultFilter === "yes" ? true : false,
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
      row,
      status,
    }: {
      row: ProductVariant;
      status: "active" | "inactive";
    }) => productVariantsService.setStatus(row.productId, row._id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-variants"] });
      setConfirmRow(null);
      toastSuccess("Variant status updated.");
    },
  });

  const defaultMutation = useMutation({
    mutationFn: (row: ProductVariant) =>
      productVariantsService.setDefault(row.productId, row._id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-variants"] });
      setConfirmRow(null);
      toastSuccess("Default variant updated.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (row: ProductVariant) => productVariantsService.remove(row.productId, row._id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-variants"] });
      setConfirmRow(null);
      toastSuccess("Variant deleted.");
    },
  });

  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const rows = listQuery.data?.data ?? [];

  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load product variants."
        : null;

  const categoryFilterOptions = useMemo(
    () => mainCategories.map((category) => ({ value: category._id, label: category.name })),
    [mainCategories]
  );

  const subcategoryFilterOptions = useMemo(() => {
    const parentId = draftCategoryFilterIds.length === 1 ? draftCategoryFilterIds[0] : null;
    return subcategories
      .filter((sub) => !parentId || sub.parent?._id === parentId || sub.parentId === parentId)
      .map((sub) => ({ value: sub._id, label: sub.name }));
  }, [subcategories, draftCategoryFilterIds]);

  const productFilterOptions = useMemo(
    () =>
      productOptions.map((product) => ({
        value: product._id,
        label: `${product.name} · ${product.productCode}`,
      })),
    [productOptions]
  );

  const extraActiveFilterCount =
    (categoryFilterIds.length > 0 ? 1 : 0) +
    (subcategoryFilterIds.length > 0 ? 1 : 0) +
    (productFilterIds.length > 0 ? 1 : 0) +
    (defaultFilter !== "all" ? 1 : 0);

  const confirmAction = () => {
    if (!confirmRow) return;
    const { row, action } = confirmRow;
    if (action === "delete") {
      deleteMutation.mutate(row);
      return;
    }
    if (action === "setDefault") {
      defaultMutation.mutate(row);
      return;
    }
    statusMutation.mutate({
      row,
      status: action === "activate" ? "active" : "inactive",
    });
  };

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const label = (
      <span className="admin-modal-confirm-message-action">
        {confirmRow.row.variantCode || confirmRow.row.name}
      </span>
    );
    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate variant?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{label} will be hidden from catalog selection while inactive.</>,
        };
      case "activate":
        return {
          title: "Activate variant?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{label} will be active again.</>,
        };
      case "setDefault":
        return {
          title: "Set as default variant?",
          confirmLabel: "Set default",
          headerIcon: <HiOutlineStar className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {label} will become the default variant for its product. The previous default will be
              cleared automatically.
            </>
          ),
        };
      case "delete":
        return {
          title: "Delete variant?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {label} will be removed from the admin. This cannot be undone from the dashboard.
            </>
          ),
        };
      default:
        return null;
    }
  }, [confirmRow]);

  const isSearchEmpty = Boolean(search) && rows.length === 0 && !listQuery.isLoading;

  return (
    <AdminResourceList
      title="Product variants"
      description="Manage product variants with dynamic specification attributes per subcategory."
      create={{
        label: "Add variant",
        onClick: () => router.push(`${adminRoutes.productVariantNew}?reset=${Date.now()}`),
      }}
      search={{
        placeholder: "Search by variant code, name, or product",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        filterExtension: (
          <>
            <AdminModalFilterMultiSelect
              label="Category"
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
            <AdminModalFilterMultiSelect
              label="Product"
              options={productFilterOptions}
              values={draftProductFilterIds}
              onChange={setDraftProductFilterIds}
            />
            <FormFieldFilterDefault
              value={draftDefaultFilter}
              onChange={setDraftDefaultFilter}
            />
          </>
        ),
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftCategoryFilterIds(categoryFilterIds);
          setDraftSubcategoryFilterIds(subcategoryFilterIds);
          setDraftProductFilterIds(productFilterIds);
          setDraftDefaultFilter(defaultFilter);
        },
        onAfterFilterApply: () => {
          setCategoryFilterIds(draftCategoryFilterIds);
          setSubcategoryFilterIds(draftSubcategoryFilterIds);
          setProductFilterIds(draftProductFilterIds);
          setDefaultFilter(draftDefaultFilter);
          setPage(1);
        },
        onFilterReset: () => {
          setCategoryFilterIds([]);
          setDraftCategoryFilterIds([]);
          setSubcategoryFilterIds([]);
          setDraftSubcategoryFilterIds([]);
          setProductFilterIds([]);
          setDraftProductFilterIds([]);
          setDefaultFilter("all");
          setDraftDefaultFilter("all");
        },
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isSearchEmpty ? "No variants match your search" : "No variants yet",
        description: isSearchEmpty
          ? "Try another code, name, or product — or clear filters."
          : "Add a variant by selecting a product and filling its specification attributes.",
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
            confirmRow?.action === "deactivate" ||
            confirmRow?.action === "delete"
              ? "danger"
              : "primary"
          }
          isLoading={
            statusMutation.isPending || deleteMutation.isPending || defaultMutation.isPending
          }
        >
          {confirmCopy ? <AdminConfirmMessage lead={confirmCopy.lead} /> : null}
        </AdminConfirmModal>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(row) => row._id}
        columns={tableColumns}
        tableClassName="admin-table--variants"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount: 5,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View variant"
                onClick={() =>
                  router.push(adminRoutes.productVariantView(row.productId, row._id))
                }
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Edit variant"
                onClick={() =>
                  router.push(adminRoutes.productVariantEdit(row.productId, row._id))
                }
              >
                <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label={row.isDefault ? "Already default" : "Set as default"}
                disabled={row.isDefault}
                onClick={() => setConfirmRow({ row, action: "setDefault" })}
              >
                <HiOutlineStar className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label={row.status === "active" ? "Deactivate variant" : "Activate variant"}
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
                label="Delete variant"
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

function FormFieldFilterDefault({
  value,
  onChange,
}: {
  value: DefaultVariantFilter;
  onChange: (value: DefaultVariantFilter) => void;
}) {
  return (
    <div className="admin-modal-filter-field">
      <span className="admin-modal-filter-field-label">Default variant</span>
      <AdminSelect
        value={value}
        onChange={(event) => onChange(event.target.value as DefaultVariantFilter)}
        options={[
          { value: "all", label: "All variants" },
          { value: "yes", label: "Default only" },
          { value: "no", label: "Non-default only" },
        ]}
        placeholder="All variants"
      />
    </div>
  );
}