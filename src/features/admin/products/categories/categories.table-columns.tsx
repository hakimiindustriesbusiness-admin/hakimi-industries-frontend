import type { AdminTableColumn } from "@/components/shared/admin-table";
import { CategoryTableImage } from "@/features/admin/products/categories/components/category-table-image";
import type { PublicCategoryDetail } from "@/features/admin/products/categories/types/category.types";

export const CATEGORIES_TABLE_COLUMNS: AdminTableColumn<PublicCategoryDetail>[] = [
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
    header: "Category name",
    colClass: "admin-table-col-category-name",
    headerClassName: "admin-table-col-category-name",
    emphasis: true,
    getValue: (category) => category.name,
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
    id: "subcategoryCount",
    type: "noOf",
    noun: "subcategories",
    colClass: "admin-table-col-subcategory-count",
    getValue: (category) => category.subcategoryCount ?? 0,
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