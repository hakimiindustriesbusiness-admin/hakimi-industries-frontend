import type { AdminTableColumn } from "@/components/shared/admin-table";
import type { BusinessCategory } from "@/features/admin/contact-management/business-categories/types/business-category.types";

export function businessCategoriesTableColumns(): AdminTableColumn<BusinessCategory>[] {
  return [
    {
      id: "categoryCode",
      type: "text",
      header: "Category code",
      colClass: "admin-table-col-code",
      emphasis: true,
      getValue: (row) => row.categoryCode || "—",
    },
    {
      id: "name",
      type: "text",
      header: "Name",
      colClass: "admin-table-col-name",
      getValue: (row) => row.name || "—",
    },
    {
      id: "description",
      type: "text",
      header: "Description",
      colClass: "admin-table-col-description",
      colStyle: { width: "14rem", maxWidth: "14rem" },
      getValue: (row) => row.description?.trim() || "—",
      getTooltip: (row) => {
        const text = row.description?.trim();
        return text && text.length > 0 ? text : undefined;
      },
    },
    {
      id: "sortOrder",
      type: "sortOrder",
      colClass: "admin-table-col-sort",
      getValue: (row) => row.sortOrder,
    },
    {
      id: "status",
      type: "status",
      colClass: "admin-table-col-status",
      getActive: (row) => row.status === "active",
    },
  ];
}