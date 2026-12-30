import type { AdminTableColumn } from "@/components/shared/admin-table";
import { CategoryTableImage } from "@/features/admin/products/categories/components/category-table-image";
import { PackagingStandardIcon } from "@/features/admin/sales/product-packaging/components/packaging-standard-icon";
import { PackagingStorefrontVisibilityIcon } from "@/features/admin/sales/product-packaging/components/packaging-storefront-visibility-icon";
import type { ProductPackaging } from "@/features/admin/sales/product-packaging/types/product-packaging.types";
import { PACKAGING_UI } from "@/lib/constants/product-packaging.constants";
import {
  resolvePackagingIsStandard,
  resolvePackagingShowOnClient,
} from "@/features/admin/sales/product-packaging/utils/product-packaging.mapper";

export function productPackagingTableColumns(): AdminTableColumn<ProductPackaging>[] {
  return [
    {
      id: "image",
      type: "custom",
      header: "Image",
      colClass: "admin-table-col-image",
      colStyle: { width: "4.5rem" },
      render: (row) => (
        <CategoryTableImage
          image={
            row.image
              ? {
                  ...row.image,
                  alt:
                    row.image.alt ??
                    row.packagingOption ??
                    row.packagingCode ??
                    "Packaging",
                }
              : row.image
          }
          name={row.packagingOption || row.packagingCode || "Packaging"}
        />
      ),
    },
    {
      id: "packagingCode",
      type: "text",
      header: "Packaging code",
      colClass: "admin-table-col-code",
      emphasis: true,
      getValue: (row) => row.packagingCode || "—",
    },
    {
      id: "packagingOption",
      type: "text",
      header: "Packaging option",
      colClass: "admin-table-col-name",
      getValue: (row) => row.packagingOption || "—",
    },
    {
      id: "packagingType",
      type: "text",
      header: "Packaging type",
      colClass: "admin-table-col-parent",
      getValue: (row) => row.packagingType || "—",
    },
    {
      id: "quantity",
      type: "text",
      header: "Quantity",
      colClass: "admin-table-col-count",
      getValue: (row) =>
        row.quantity != null && Number.isFinite(row.quantity) ? String(row.quantity) : "—",
    },
    {
      id: "unit",
      type: "text",
      header: "Unit",
      colClass: "admin-table-col-parent",
      getValue: (row) => row.unit || "—",
    },
    {
      id: "isStandard",
      type: "custom",
      header: PACKAGING_UI.isStandardTableHeader,
      colClass: "admin-table-col-default",
      colStyle: { width: "6.5rem" },
      headerClassName: "text-center admin-table-th-default",
      cellClassName: "text-center admin-table-td-default",
      render: (row) => (
        <PackagingStandardIcon isStandard={resolvePackagingIsStandard(row)} />
      ),
    },
    {
      id: "showOnClient",
      type: "custom",
      header: PACKAGING_UI.showOnClientTableHeader,
      colClass: "admin-table-col-default",
      colStyle: { width: "6.5rem" },
      headerClassName: "text-center admin-table-th-default",
      cellClassName: "text-center admin-table-td-default",
      render: (row) => (
        <PackagingStorefrontVisibilityIcon visible={resolvePackagingShowOnClient(row)} />
      ),
    },
    {
      id: "status",
      type: "status",
      placement: "afterTimestamps",
      colClass: "admin-table-col-status",
      getActive: (row) => row.status === "active",
    },
    {
      id: "sortOrder",
      type: "sortOrder",
      colClass: "admin-table-col-sort",
      getValue: (row) => row.sortOrder,
    },
  ];
}