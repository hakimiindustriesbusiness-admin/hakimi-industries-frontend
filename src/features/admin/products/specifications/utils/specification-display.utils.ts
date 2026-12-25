import {
  SPECIFICATION_FIELD_TYPE_OPTIONS,
  SPECIFICATION_TYPES_WITH_OPTIONS,
} from "@/lib/constants/product-specifications.constants";
import type {
  SpecificationAttributeInput,
  SpecificationOption,
} from "@/features/admin/products/specifications/types/product-specification.types";

const EMPTY_CELL = "—";

export function specificationTypeLabel(type: string): string {
  return SPECIFICATION_FIELD_TYPE_OPTIONS.find((item) => item.value === type)?.label ?? type;
}

export function meaningfulSpecificationOptions(options?: SpecificationOption[]): SpecificationOption[] {
  return (options ?? []).filter(
    (option) =>
      Boolean(option.label?.trim()) ||
      Boolean(option.displayLabel?.trim()) ||
      Boolean(option.value?.trim())
  );
}

export function sortSpecificationAttributes(
  attributes: SpecificationAttributeInput[]
): SpecificationAttributeInput[] {
  return [...attributes].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label)
  );
}

export function formatSpecificationValidation(attribute: SpecificationAttributeInput): string {
  const parts: string[] = [];

  if (attribute.type === "number") {
    if (attribute.min != null && attribute.max != null) {
      parts.push(`Range ${attribute.min}–${attribute.max}`);
    } else if (attribute.min != null) {
      parts.push(`Min ${attribute.min}`);
    } else if (attribute.max != null) {
      parts.push(`Max ${attribute.max}`);
    }
  }

  if (attribute.type === "text" || attribute.type === "textarea") {
    if (attribute.minLength != null && attribute.maxLength != null) {
      parts.push(`${attribute.minLength}–${attribute.maxLength} characters`);
    } else if (attribute.minLength != null) {
      parts.push(`Min ${attribute.minLength} characters`);
    } else if (attribute.maxLength != null) {
      parts.push(`Max ${attribute.maxLength} characters`);
    }
  }

  return parts.length > 0 ? parts.join(" · ") : EMPTY_CELL;
}

export function optionDisplayLabel(option: SpecificationOption): string {
  return (
    option.displayLabel?.trim() || option.label?.trim() || option.value?.trim() || EMPTY_CELL
  );
}

export interface SpecificationFieldConfigRow {
  id: "code" | "placeholder" | "unit" | "validation";
  label: string;
  value: string;
}

/** Label / value rows for the field configuration table on view. */
export function specificationFieldConfigRows(
  attribute: SpecificationAttributeInput
): SpecificationFieldConfigRow[] {
  const rows: SpecificationFieldConfigRow[] = [];

  rows.push({
    id: "code",
    label: "Code",
    value: attribute.code?.trim() || EMPTY_CELL,
  });

  if (attribute.type !== "boolean") {
    const raw = attribute.placeholder;
    rows.push({
      id: "placeholder",
      label: "Placeholder",
      value: raw == null || raw === "" ? EMPTY_CELL : raw,
    });
  }

  if (attribute.type === "number") {
    rows.push({
      id: "unit",
      label: "Unit",
      value: attribute.unit?.trim() || EMPTY_CELL,
    });
  }

  if (attribute.type !== "boolean" && !SPECIFICATION_TYPES_WITH_OPTIONS.has(attribute.type)) {
    rows.push({
      id: "validation",
      label: "Validation",
      value: formatSpecificationValidation(attribute),
    });
  }

  return rows;
}