"use client";

import { AdminTableText } from "@/components/shared/admin-table-text";
import type { EnquiryProductRequirement } from "@/features/admin/sales/enquiries/types/enquiry.types";
import { requirementRefLabel } from "@/features/admin/sales/enquiries/utils/enquiry.mapper";

interface EnquiryViewProductRequirementsTableProps {
  rows: EnquiryProductRequirement[];
}

export function EnquiryViewProductRequirementsTable({
  rows,
}: EnquiryViewProductRequirementsTableProps) {
  if (rows.length === 0) {
    return <p className="text-sm text-[var(--admin-muted)]">No requirements recorded.</p>;
  }

  return (
    <div className="admin-enquiry-requirements-table-wrap admin-enquiry-view-requirements-table-wrap">
      <div className="admin-list-table-panel">
        <div className="admin-table-scroll">
          <table className="admin-table admin-table--enquiry-requirements admin-table--enquiry-requirements-view">
            <colgroup>
              <col />
              <col />
              <col />
              <col />
              <col />
              <col className="admin-enquiry-req-col-qty" />
            </colgroup>
            <thead>
              <tr className="admin-table-row">
                <th className="admin-table-th admin-table-th-center">Category</th>
                <th className="admin-table-th admin-table-th-center">Subcategory</th>
                <th className="admin-table-th admin-table-th-center">Product</th>
                <th className="admin-table-th admin-table-th-center">Variant</th>
                <th className="admin-table-th admin-table-th-center">Packaging</th>
                <th className="admin-table-th admin-table-th-center admin-table-th-count">Qty</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const isFreeText = row.requirementType === "free_text";
                return (
                  <tr key={row._id ?? `requirement-${index}`} className="admin-table-row">
                    <td className="admin-table-td admin-table-td-center">
                      <AdminTableText className="admin-table-text--center">
                        {isFreeText ? "Free text" : requirementRefLabel(row.category)}
                      </AdminTableText>
                    </td>
                    <td className="admin-table-td admin-table-td-center">
                      <AdminTableText className="admin-table-text--center">
                        {isFreeText ? "—" : requirementRefLabel(row.subcategory)}
                      </AdminTableText>
                    </td>
                    <td className="admin-table-td admin-table-td-center">
                      <AdminTableText className="admin-table-text--center">
                        {isFreeText
                          ? row.requirementDescription?.trim() || "—"
                          : requirementRefLabel(row.product)}
                      </AdminTableText>
                    </td>
                    <td className="admin-table-td admin-table-td-center">
                      <AdminTableText className="admin-table-text--center">
                        {isFreeText ? "—" : requirementRefLabel(row.variant)}
                      </AdminTableText>
                    </td>
                    <td className="admin-table-td admin-table-td-center">
                      <AdminTableText className="admin-table-text--center">
                        {isFreeText ? "—" : requirementRefLabel(row.packaging)}
                      </AdminTableText>
                    </td>
                    <td className="admin-table-td admin-table-td-center admin-table-td-count">
                      {row.requestedQuantity != null ? String(row.requestedQuantity) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}