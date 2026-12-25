import type { AdminTableColumn } from "@/components/shared/admin-table";
import { CategoryTableImage } from "@/features/admin/products/categories/components/category-table-image";
import type { PublicCategoryDetail } from "@/features/admin/products/categories/types/category.types";

export const SUBCATEGORIES_TABLE_COLUMNS: AdminTableColumn<PublicCategoryDetail>[] = [
  {
    id: "image",
    type: "custom",
    header: "Image",
    colClass: "admin-category-table-col-image",
    cellClassName: "admin-category-table-image-cell",
    render: (category) => <CategoryTableImage image={category.image} name={category.name} />,
  },
  {
    id: "code",
    type: "text",
    header: "Code",
    colClass: "admin-table-col-code",
    cellClassName: "tabular-nums font-medium text-[var(--admin-muted)]",
    emphasis: true,
    getValue: (category) => category.code,
  },
  {
    id: "name",
    type: "text",
    header: "Subcategory name",
    colClass: "admin-table-col-subcategory-name",
    headerClassName: "admin-table-col-subcategory-name",
    emphasis: true,
    getValue: (category) => category.name,
  },
  {
    id: "parent",
    type: "text",
    header: "Category",
    colClass: "admin-table-col-parent",
    headerClassName: "admin-table-col-parent",
    getValue: (category) => category.parent?.name ?? "—",
    getTooltip: (category) => category.parent?.name,
  },
  {
    id: "slug",
    type: "text",
    header: "Slug",
    colClass: "admin-table-col-slug",
    headerClassName: "admin-table-col-slug",
    getValue: (category) => category.slug,
  },
    {
      id: "status",
      type: "status",
      colClass: "admin-table-col-status",
      getActive: (category) => category.isActive,
    },
  {
    id: "sortOrder",
    type: "sortOrder",
    colClass: "admin-table-col-sort",
    getValue: (category) => category.sortOrder,
  },
];