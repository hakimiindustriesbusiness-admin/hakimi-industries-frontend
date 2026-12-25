import type { AdminTableColumn } from "@/components/shared/admin-table";
import type { ProductSpecification } from "@/features/admin/products/specifications/types/product-specification.types";
import {
  specificationActiveFieldLabels,
  specificationCounts,
} from "@/features/admin/products/specifications/utils/product-specification.mapper";
import { SPECIFICATION_UI } from "@/lib/constants/specification-ui.constants";

export function specificationTableColumns(ctx: {
  categoryNameById: Map<string, string>;
  subcategoryNameById: Map<string, string>;
}): AdminTableColumn<ProductSpecification>[] {
  const { categoryNameById, subcategoryNameById } = ctx;

  return [
    {
      id: "category",
      type: "text",
      header: "Category",
      colClass: "admin-table-col-parent",
      getValue: (row) =>
        row.category?.name ?? categoryNameById.get(row.categoryId) ?? "—",
    },
    {
      id: "subcategory",
      type: "text",
      header: "Subcategory",
      colClass: "admin-table-col-parent",
      emphasis: true,
      getValue: (row) =>
        row.subcategory?.name ?? subcategoryNameById.get(row.subcategoryId) ?? "—",
    },
    {
      id: "fieldNames",
      type: "centerText",
      header: SPECIFICATION_UI.tableFieldNamesColumn,
      colClass: "admin-table-col-spec-fields",
      getValue: (row) => specificationActiveFieldLabels(row.attributes),
    },
    {
      id: "activeFields",
      type: "count",
      header: SPECIFICATION_UI.tableNoOfActiveFields,
      colClass: "admin-table-col-sort",
      getValue: (row) => specificationCounts(row.attributes).total,
    },
    {
      id: "requiredFields",
      type: "count",
      header: SPECIFICATION_UI.tableNoOfRequiredFields,
      colClass: "admin-table-col-sort",
      getValue: (row) => specificationCounts(row.attributes).required,
    },
    {
      id: "inactiveFields",
      type: "count",
      header: SPECIFICATION_UI.tableNoOfInactiveFields,
      colClass: "admin-table-col-sort",
      muted: true,
      getValue: (row) => specificationCounts(row.attributes).inactive,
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