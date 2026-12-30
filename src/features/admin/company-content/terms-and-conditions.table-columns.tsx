import type { AdminTableColumn } from "@/components/shared/admin-table";
import { CompanyContentDefaultIcon } from "@/features/admin/company-content/components/company-content-default-icon";
import type { CompanyContent } from "@/features/admin/company-content/types/company-content.types";

export function termsAndConditionsTableColumns(): AdminTableColumn<CompanyContent>[] {
  return [
    {
      id: "title",
      type: "text",
      header: "Title",
      colClass: "admin-table-col-name",
      emphasis: true,
      getValue: (row) => row.title || "—",
    },
    {
      id: "totalTerms",
      type: "noOf",
      noun: "Terms",
      colClass: "admin-table-col-count",
      getValue: (row) => row.totalTerms ?? row.terms.length,
    },
    {
      id: "isDefault",
      type: "custom",
      header: "Default",
      colClass: "admin-table-col-default",
      colStyle: { width: "6.5rem" },
      headerClassName: "text-center admin-table-th-default",
      cellClassName: "text-center admin-table-td-default",
      render: (row) => (
        <CompanyContentDefaultIcon
          isDefault={row.isDefault}
          labelWhenDefault="Default terms"
          labelWhenNot="Not default"
        />
      ),
    },
    {
      id: "status",
      type: "status",
      colClass: "admin-table-col-status",
      getActive: (row) => row.status === "active",
    },
  ];
}
