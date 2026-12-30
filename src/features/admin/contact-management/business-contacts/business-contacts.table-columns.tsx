import type { AdminTableColumn } from "@/components/shared/admin-table";
import type { BusinessContact } from "@/features/admin/contact-management/business-contacts/types/business-contact.types";
import { businessContactCategoryName } from "@/features/admin/contact-management/business-contacts/utils/business-contact.mapper";

export function businessContactsTableColumns(): AdminTableColumn<BusinessContact>[] {
  return [
    {
      id: "contactCode",
      type: "text",
      header: "Contact code",
      colClass: "admin-table-col-code",
      emphasis: true,
      getValue: (row) => row.contactCode || "—",
    },
    {
      id: "name",
      type: "text",
      header: "Contact name",
      colClass: "admin-table-col-name",
      getValue: (row) => row.name || "—",
    },
    {
      id: "phoneNumber",
      type: "text",
      header: "Phone number",
      colClass: "admin-table-col-parent",
      getValue: (row) => row.phoneNumber || "—",
    },
    {
      id: "businessCategory",
      type: "text",
      header: "Business category",
      colClass: "admin-table-col-parent",
      getValue: (row) => businessContactCategoryName(row),
      getTooltip: (row) => {
        const name = businessContactCategoryName(row);
        return name !== "—" ? name : undefined;
      },
    },
    {
      id: "email",
      type: "text",
      header: "Email",
      colClass: "admin-table-col-email",
      getValue: (row) => row.email?.trim() || "—",
      getTooltip: (row) => {
        const email = row.email?.trim();
        return email || undefined;
      },
    },
    {
      id: "status",
      type: "status",
      colClass: "admin-table-col-status",
      getActive: (row) => row.status === "active",
    },
  ];
}