import type { AdminTableColumn } from "@/components/shared/admin-table";
import type { ProductVariant } from "@/features/admin/products/variants/types/product-variant.types";
import { HiOutlineMinus, HiStar } from "react-icons/hi2";

export function variantsTableColumns(ctx: {
  categoryNameById: Map<string, string>;
  subcategoryNameById: Map<string, string>;
  productNameById: Map<string, string>;
}): AdminTableColumn<ProductVariant>[] {
  const { categoryNameById, subcategoryNameById, productNameById } = ctx;

  return [
    {
      id: "variantCode",
      type: "text",
      header: "Variant code",
      colClass: "admin-table-col-code",
      emphasis: true,
      getValue: (row) => row.variantCode || "—",
    },
    {
      id: "name",
      type: "text",
      header: "Variant name",
      colClass: "admin-table-col-name",
      getValue: (row) => row.name || "—",
    },
    {
      id: "default",
      type: "custom",
      header: "Default",
      colClass: "admin-table-col-default",
      colStyle: { width: "6.5rem" },
      headerClassName: "text-center admin-table-th-default",
      cellClassName: "text-center admin-table-td-default",
      render: (row) => (
        <span
          className="inline-flex items-center justify-center"
          role="img"
          aria-label={row.isDefault ? "Default variant" : "Not default variant"}
          title={row.isDefault ? "Default variant" : "Not default variant"}
        >
          {row.isDefault ? (
            <HiStar className="h-[1.125rem] w-[1.125rem] text-[var(--brand-secondary)]" aria-hidden />
          ) : (
            <HiOutlineMinus
              className="h-[1.125rem] w-[1.125rem] text-[var(--admin-muted)]"
              aria-hidden
            />
          )}
        </span>
      ),
    },
    {
      id: "product",
      type: "text",
      header: "Product",
      colClass: "admin-table-col-name",
      getValue: (row) => row.product?.name ?? productNameById.get(row.productId) ?? "—",
    },
    {
      id: "category",
      type: "text",
      header: "Category",
      colClass: "admin-table-col-parent",
      getValue: (row) => {
        const id = row.category?._id ?? row.categoryId ?? row.product?.categoryId;
        return row.category?.name ?? (id ? categoryNameById.get(id) : undefined) ?? "—";
      },
    },
    {
      id: "subcategory",
      type: "text",
      header: "Subcategory",
      colClass: "admin-table-col-parent",
      getValue: (row) => {
        const id = row.subcategory?._id ?? row.subcategoryId ?? row.product?.subcategoryId;
        return row.subcategory?.name ?? (id ? subcategoryNameById.get(id) : undefined) ?? "—";
      },
    },
    {
      id: "status",
      type: "status",
      placement: "afterTimestamps",
      colClass: "admin-table-col-status",
      getActive: (row) => row.status === "active",
    },
  ];
}