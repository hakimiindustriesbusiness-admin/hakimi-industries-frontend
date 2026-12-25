"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import type { ProductVariant } from "@/features/admin/products/variants/types/product-variant.types";
import { formatAdminDateTime } from "@/features/admin/products/specifications/utils/format";
import { HiOutlineMinus, HiStar } from "react-icons/hi2";

interface VariantViewContentProps {
  variant: ProductVariant;
  productName: string;
  productCode: string;
  categoryName: string;
  subcategoryName: string;
}

export function VariantViewContent({
  variant,
  productName,
  productCode,
  categoryName,
  subcategoryName,
}: VariantViewContentProps) {
  const attributeRows =
    variant.attributeDetails ??
    Object.entries(variant.attributes).map(([code, value]) => ({
      code,
      label: code,
      displayValue: Array.isArray(value) ? value.join(", ") : String(value),
      value,
    }));

  return (
    <div className="admin-spec-view">
      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Product information" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Product name" value={productName} />
          <AdminRecordField label="Product code" value={productCode} />
          <AdminRecordField label="Category" value={categoryName} />
          <AdminRecordField label="Subcategory" value={subcategoryName} />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Variant information" />
        <VariantViewLabelValueTable
          labelHeader="Label"
          valueHeader="Value"
          rows={[
            { id: "variantCode", label: "Variant code", value: variant.variantCode || "—" },
            { id: "name", label: "Variant name", value: variant.name || "—" },
            {
              id: "default",
              label: "Default variant",
              value: variant.isDefault ? (
                <HiStar
                  className="h-[1.125rem] w-[1.125rem] text-[var(--brand-secondary)]"
                  aria-label="Default variant"
                  title="Default variant"
                />
              ) : (
                <HiOutlineMinus
                  className="h-[1.125rem] w-[1.125rem] text-[var(--admin-muted)]"
                  aria-label="Not default"
                  title="Not default"
                />
              ),
            },
            {
              id: "status",
              label: "Status",
              value: (
                <Badge variant={variant.status === "active" ? "success" : "danger"}>
                  {variant.status === "active" ? "Active" : "Inactive"}
                </Badge>
              ),
            },
            { id: "sortOrder", label: "Sort order", value: String(variant.sortOrder) },
            {
              id: "createdAt",
              label: "Created at",
              value: formatAdminDateTime(variant.createdAt),
            },
            {
              id: "updatedAt",
              label: "Updated at",
              value: formatAdminDateTime(variant.updatedAt),
            },
          ]}
        />
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Variant specifications" />
        {attributeRows.length === 0 ? (
          <p className="admin-spec-view-empty">No attribute values recorded.</p>
        ) : (
          <VariantViewLabelValueTable
            labelHeader="Attribute"
            valueHeader="Value"
            rows={attributeRows.map((row) => ({
              id: row.code,
              label: row.label,
              value: row.displayValue,
            }))}
          />
        )}
      </AdminRecordPanel>
    </div>
  );
}

function VariantViewLabelValueTable({
  rows,
  labelHeader = "Label",
  valueHeader = "Value",
}: {
  rows: Array<{ id: string; label: string; value: ReactNode }>;
  labelHeader?: string;
  valueHeader?: string;
}) {
  return (
    <div className="admin-variant-view-spec-table-wrap">
      <table className="admin-spec-field-readonly__config-table admin-variant-view-spec-table">
        <thead>
          <tr>
            <th scope="col">{labelHeader}</th>
            <th scope="col">{valueHeader}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.label}</th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}