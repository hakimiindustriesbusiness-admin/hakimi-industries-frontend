"use client";

import { Badge } from "@/components/ui/badge";
import { SpecificationFieldConfigTable } from "@/features/admin/products/specifications/components/specification-field-config-table";
import { SpecificationFieldOptionsTable } from "@/features/admin/products/specifications/components/specification-field-options-table";
import type { SpecificationAttributeInput } from "@/features/admin/products/specifications/types/product-specification.types";
import {
  sortSpecificationAttributes,
  specificationTypeLabel,
} from "@/features/admin/products/specifications/utils/specification-display.utils";
import { SPECIFICATION_TYPES_WITH_OPTIONS } from "@/lib/constants/product-specifications.constants";
import { SPECIFICATION_UI } from "@/lib/constants/specification-ui.constants";

export interface SpecificationFieldsDisplayProps {
  attributes: SpecificationAttributeInput[];
  emptyMessage?: string;
}

/**
 * Shared read-only field cards (label/value config table + options table).
 * Used on specification **view** and as **preview** on create/edit.
 */
export function SpecificationFieldsDisplay({
  attributes,
  emptyMessage = SPECIFICATION_UI.noActiveFields,
}: SpecificationFieldsDisplayProps) {
  const rows = sortSpecificationAttributes(attributes);

  if (rows.length === 0) {
    return <p className="admin-spec-view-empty">{emptyMessage}</p>;
  }

  return (
    <ol className="admin-spec-field-readonly-list">
      {rows.map((attribute, index) => {
        const showOptions = SPECIFICATION_TYPES_WITH_OPTIONS.has(attribute.type);
        const rowKey = attribute.code ?? `${attribute.sortOrder}-${attribute.label}-${index}`;

        return (
          <li key={rowKey}>
            <article
              className={
                attribute.isActive
                  ? "admin-spec-field-readonly"
                  : "admin-spec-field-readonly admin-spec-field-readonly--inactive"
              }
            >
              <header className="admin-spec-field-readonly__head">
                <div className="admin-spec-field-readonly__head-main">
                  <span className="admin-spec-field-readonly__order">{attribute.sortOrder}</span>
                  <h3 className="admin-spec-field-readonly__name">
                    {attribute.label?.trim() || "Untitled field"}
                  </h3>
                </div>
                <div className="admin-spec-field-readonly__badges">
                  <Badge variant="sidebar" className="admin-spec-field-readonly__type">
                    {specificationTypeLabel(attribute.type)}
                  </Badge>
                  <Badge variant={attribute.required ? "gold" : "default"}>
                    {attribute.required ? "Required" : "Optional"}
                  </Badge>
                  <Badge variant={attribute.isActive ? "success" : "danger"}>
                    {attribute.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </header>

              <section className="admin-spec-field-readonly__config" aria-label="Field configuration">
                <SpecificationFieldConfigTable attribute={attribute} />
              </section>

              {showOptions ? (
                <section className="admin-spec-field-readonly__options" aria-label="Field options">
                  <h4 className="admin-spec-field-readonly__options-title">Options</h4>
                  <SpecificationFieldOptionsTable options={attribute.options} />
                </section>
              ) : null}
            </article>
          </li>
        );
      })}
    </ol>
  );
}