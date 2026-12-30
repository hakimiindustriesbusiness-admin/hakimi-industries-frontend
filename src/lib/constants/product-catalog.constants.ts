export const PRODUCT_GST_TYPE_OPTIONS = [
  { value: "percentage", label: "Percentage" },
  { value: "number", label: "Number" },
] as const;

export type ProductGstType = (typeof PRODUCT_GST_TYPE_OPTIONS)[number]["value"];

export const PRODUCT_GST_VALUE_MIN = 0;
export const PRODUCT_GST_VALUE_MAX = 100;

export function productGstTypeLabel(type: ProductGstType): string {
  return PRODUCT_GST_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export function formatProductGstValue(
  value: number | undefined | null,
  type: ProductGstType
): string {
  if (value == null || Number.isNaN(value)) return "—";
  if (type === "percentage") {
    return `${value}%`;
  }
  return String(value);
}