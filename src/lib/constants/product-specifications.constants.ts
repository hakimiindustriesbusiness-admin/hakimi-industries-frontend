import type { SpecificationFieldType } from "@/features/admin/products/specifications/types/product-specification.types";

export const PRODUCT_SPECIFICATIONS_MODULE = "product-specifications" as const;

export const SPECIFICATION_FIELD_TYPE_OPTIONS: ReadonlyArray<{
  value: SpecificationFieldType;
  label: string;
}> = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "select", label: "Select" },
  { value: "multiselect", label: "Multiselect" },
  { value: "boolean", label: "Boolean" },
  { value: "textarea", label: "Textarea" },
] as const;

export const SPECIFICATION_TYPES_WITH_OPTIONS: ReadonlySet<SpecificationFieldType> = new Set([
  "select",
  "multiselect",
]);