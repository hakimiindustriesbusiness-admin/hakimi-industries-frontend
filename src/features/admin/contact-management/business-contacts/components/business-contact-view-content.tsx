"use client";

import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { Badge } from "@/components/ui/badge";
import type { BusinessContact } from "@/features/admin/contact-management/business-contacts/types/business-contact.types";
import { businessContactCategoryName } from "@/features/admin/contact-management/business-contacts/utils/business-contact.mapper";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";

interface BusinessContactViewContentProps {
  contact: BusinessContact;
}

export function BusinessContactViewContent({ contact }: BusinessContactViewContentProps) {
  return (
    <div className="admin-spec-view">
      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Contact details" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Contact code" value={contact.contactCode || "—"} />
          <AdminRecordField label="Contact name" value={contact.name || "—"} />
          <AdminRecordField label="Phone number" value={contact.phoneNumber || "—"} />
          <AdminRecordField
            label="Business category"
            value={businessContactCategoryName(contact)}
          />
          <AdminRecordField label="Email" value={contact.email?.trim() || "—"} />
          <AdminRecordField
            label="Status"
            value={
              <Badge variant={contact.status === "active" ? "success" : "danger"}>
                {contact.status === "active" ? "Active" : "Inactive"}
              </Badge>
            }
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Record history" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField
            label="Created date"
            value={formatAdminDateTime(contact.createdAt)}
          />
          <AdminRecordField
            label="Last updated date"
            value={formatAdminDateTime(contact.updatedAt)}
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>
    </div>
  );
}