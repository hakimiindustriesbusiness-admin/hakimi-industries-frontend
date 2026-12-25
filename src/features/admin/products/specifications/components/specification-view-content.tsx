"use client";

import { Badge } from "@/components/ui/badge";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { SpecificationFieldsDisplay } from "@/features/admin/products/specifications/components/specification-fields-display";
import type { ProductSpecification } from "@/features/admin/products/specifications/types/product-specification.types";
import { specificationCounts } from "@/features/admin/products/specifications/utils/product-specification.mapper";
import { formatAdminDateTime } from "@/features/admin/products/specifications/utils/format";
import { SPECIFICATION_UI } from "@/lib/constants/specification-ui.constants";

interface SpecificationViewContentProps {
  specification: ProductSpecification;
  categoryName: string;
  subcategoryName: string;
}

export function SpecificationViewContent({
  specification,
  categoryName,
  subcategoryName,
}: SpecificationViewContentProps) {
  const counts = specificationCounts(specification.attributes);

  return (
    <div className="admin-spec-view">
      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Configuration summary" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Main category" value={categoryName} />
          <AdminRecordField label="Subcategory" value={subcategoryName} />
          <AdminRecordField
            label="Status"
            value={
              <Badge variant={specification.status === "active" ? "success" : "danger"}>
                {specification.status === "active" ? "Active" : "Inactive"}
              </Badge>
            }
          />
          <AdminRecordField label={SPECIFICATION_UI.totalFields} value={String(counts.total)} />
          <AdminRecordField label={SPECIFICATION_UI.requiredFields} value={String(counts.required)} />
          <AdminRecordField label="Created at" value={formatAdminDateTime(specification.createdAt)} />
          <AdminRecordField label="Updated at" value={formatAdminDateTime(specification.updatedAt)} />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title={SPECIFICATION_UI.viewSectionTitle} />
        <SpecificationFieldsDisplay
          attributes={specification.attributes}
          emptyMessage="No specification fields configured."
        />
      </AdminRecordPanel>
    </div>
  );
}