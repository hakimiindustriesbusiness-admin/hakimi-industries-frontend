import type { AdminTableColumn } from "@/components/shared/admin-table";
import { CompanyContentDefaultIcon } from "@/features/admin/company-content/components/company-content-default-icon";
import type { CompanyContent } from "@/features/admin/company-content/types/company-content.types";

export function privacyPolicyTableColumns(): AdminTableColumn<CompanyContent>[] {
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
      id: "description",
      type: "text",
      header: "Description",
      colClass: "admin-table-col-description",
      colStyle: { width: "14rem", maxWidth: "14rem" },
      getValue: (row) => row.description?.trim() || "—",
      getTooltip: (row) => row.description?.trim() || undefined,
    },
    {
      id: "totalPolicies",
      type: "noOf",
      noun: "Policies",
      colClass: "admin-table-col-count",
      getValue: (row) => row.totalPolicies ?? row.policies.length,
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
          labelWhenDefault="Default privacy policy"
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
