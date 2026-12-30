"use client";

import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { Badge } from "@/components/ui/badge";
import { CompanyContentDefaultIcon } from "@/features/admin/company-content/components/company-content-default-icon";
import { CompanyContentEntriesViewTable } from "@/features/admin/company-content/components/company-content-entries-view-table";
import type {
  CompanyContent,
  CompanyContentVariant,
} from "@/features/admin/company-content/types/company-content.types";
import { companyContentStatusLabel } from "@/lib/constants/company-contents.constants";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";

interface CompanyContentViewContentProps {
  variant: CompanyContentVariant;
  content: CompanyContent;
}

export function CompanyContentViewContent({ variant, content }: CompanyContentViewContentProps) {
  const isTerms = variant === "terms";
  const entryRows = isTerms ? content.terms : content.policies;

  return (
    <div className="admin-spec-view">
      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title={isTerms ? "Terms details" : "Policy details"} />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Title" value={content.title || "—"} />
          <AdminRecordField
            label="Description"
            className="admin-record-form-span-full"
            value={content.description?.trim() || "—"}
          />
          <AdminRecordField
            label={isTerms ? "Default terms" : "Default privacy policy"}
            value={
              <CompanyContentDefaultIcon
                isDefault={content.isDefault}
                labelWhenDefault={isTerms ? "Default terms" : "Default privacy policy"}
                labelWhenNot="Not default"
              />
            }
          />
          <AdminRecordField
            label="Status"
            value={
              <Badge variant={content.status === "active" ? "success" : "danger"}>
                {companyContentStatusLabel(content.status)}
              </Badge>
            }
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title={isTerms ? "Terms" : "Policies"} />
        {entryRows.length === 0 ? (
          <p className="admin-spec-view-empty">
            {isTerms ? "No terms added." : "No policy entries added."}
          </p>
        ) : isTerms ? (
          <CompanyContentEntriesViewTable variant="terms" rows={content.terms} />
        ) : (
          <CompanyContentEntriesViewTable variant="policies" rows={content.policies} />
        )}
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Audit information" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Created date" value={formatAdminDateTime(content.createdAt)} />
          <AdminRecordField label="Updated date" value={formatAdminDateTime(content.updatedAt)} />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>
    </div>
  );
}