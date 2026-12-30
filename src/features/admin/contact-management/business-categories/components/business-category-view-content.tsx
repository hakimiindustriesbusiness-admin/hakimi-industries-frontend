"use client";

import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { Badge } from "@/components/ui/badge";
import { formatBusinessCategoryAuditUser } from "@/features/admin/contact-management/business-categories/utils/business-category.mapper";
import type { BusinessCategory } from "@/features/admin/contact-management/business-categories/types/business-category.types";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";

interface BusinessCategoryViewContentProps {
  category: BusinessCategory;
}

export function BusinessCategoryViewContent({ category }: BusinessCategoryViewContentProps) {
  return (
    <div className="admin-spec-view">
      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Category details" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Category code" value={category.categoryCode || "—"} />
          <AdminRecordField label="Name" value={category.name || "—"} />
          <AdminRecordField
            label="Description"
            className="admin-record-form-span-full"
            value={category.description?.trim() || "—"}
          />
          <AdminRecordField label="Sort order" value={String(category.sortOrder)} />
          <AdminRecordField
            label="Status"
            value={
              <Badge variant={category.status === "active" ? "success" : "danger"}>
                {category.status === "active" ? "Active" : "Inactive"}
              </Badge>
            }
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Audit information" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField
            label="Created by"
            value={formatBusinessCategoryAuditUser(category.createdBy)}
          />
          <AdminRecordField
            label="Updated by"
            value={formatBusinessCategoryAuditUser(category.updatedBy)}
          />
          <AdminRecordField
            label="Created date"
            value={formatAdminDateTime(category.createdAt)}
          />
          <AdminRecordField
            label="Updated date"
            value={formatAdminDateTime(category.updatedAt)}
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>
    </div>
  );
}