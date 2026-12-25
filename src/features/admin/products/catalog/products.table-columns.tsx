import type { AdminTableColumn } from "@/components/shared/admin-table";
import { CategoryTableImage } from "@/features/admin/products/categories/components/category-table-image";
import type { AdminProduct } from "@/features/admin/products/catalog/types/product.types";

export function productsTableColumns(ctx: {
  categoryNameById: Map<string, string>;
  subcategoryNameById: Map<string, string>;
}): AdminTableColumn<AdminProduct>[] {
  const { categoryNameById, subcategoryNameById } = ctx;

  return [
    {
      id: "image",
      type: "custom",
      header: "Image",
      colClass: "admin-category-table-col-image",
      cellClassName: "admin-category-table-image-cell",
      render: (product) => (
        <CategoryTableImage image={product.thumbnailImage} name={product.name} />
      ),
    },
    {
      id: "code",
      type: "text",
      header: "Code",
      colClass: "admin-table-col-code",
      cellClassName: "tabular-nums font-medium text-[var(--admin-muted)]",
      emphasis: true,
      getValue: (product) => product.productCode,
    },
    {
      id: "name",
      type: "text",
      header: "Product name",
      colClass: "admin-table-col-product-name",
      headerClassName: "admin-table-col-product-name",
      emphasis: true,
      getValue: (product) => product.name,
    },
    {
      id: "category",
      type: "text",
      header: "Category",
      colClass: "admin-table-col-parent",
      headerClassName: "admin-table-col-parent",
      getValue: (product) => categoryNameById.get(product.categoryId) ?? "—",
    },
    {
      id: "subcategory",
      type: "text",
      header: "Subcategory",
      colClass: "admin-table-col-parent",
      headerClassName: "admin-table-col-parent",
      getValue: (product) => subcategoryNameById.get(product.subcategoryId) ?? "—",
    },
    {
      id: "galleryCount",
      type: "noOf",
      noun: "gallery images",
      colClass: "admin-table-col-gallery",
      getValue: (product) => product.galleryImages.length,
    },
    {
      id: "status",
      type: "status",
      colClass: "admin-table-col-status",
      getActive: (product) => product.status === "active",
    },
    {
      id: "sortOrder",
      type: "sortOrder",
      colClass: "admin-table-col-sort",
      getValue: (product) => product.sortOrder,
    },
  ];
}