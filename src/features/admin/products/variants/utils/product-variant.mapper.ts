import type {
  ProductVariant,
  VariantAttributeDetail,
  VariantAttributeValue,
  VariantProductOption,
  VariantSpecificationAttribute,
  VariantSpecificationsConfig,
} from "@/features/admin/products/variants/types/product-variant.types";
import { normalizeProductSpecification } from "@/features/admin/products/specifications/utils/product-specification.mapper";
import type { ProductSpecification } from "@/features/admin/products/specifications/types/product-specification.types";

function normalizeAttributeValue(raw: unknown): VariantAttributeValue | undefined {
  if (typeof raw === "string" || typeof raw === "number" || typeof raw === "boolean") {
    return raw;
  }
  if (Array.isArray(raw)) {
    const items = raw.filter((item) => typeof item === "string") as string[];
    return items.length > 0 ? items : undefined;
  }
  return undefined;
}

function normalizeAttributesRecord(raw: unknown): Record<string, VariantAttributeValue> {
  if (raw == null || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const record = raw as Record<string, unknown>;
  const out: Record<string, VariantAttributeValue> = {};
  for (const [key, value] of Object.entries(record)) {
    const normalized = normalizeAttributeValue(value);
    if (normalized !== undefined) {
      out[key] = normalized;
    }
  }
  return out;
}

function normalizeAttributeDetails(raw: unknown): VariantAttributeDetail[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const details: VariantAttributeDetail[] = [];
  for (const item of raw) {
    if (item == null || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const code = typeof row.code === "string" ? row.code.trim() : "";
    const label = typeof row.label === "string" ? row.label.trim() : "";
    const displayValue =
      typeof row.displayValue === "string"
        ? row.displayValue
        : typeof row.display_value === "string"
          ? row.display_value
          : "";
    const value = normalizeAttributeValue(row.value);
    if (!code || value === undefined) continue;
    details.push({
      code,
      label: label || code,
      displayValue: displayValue || String(value),
      value,
      unit: typeof row.unit === "string" ? row.unit : undefined,
    });
  }
  return details.length > 0 ? details : undefined;
}

export function normalizeProductVariant(raw: ProductVariant): ProductVariant {
  const fromRecord = normalizeAttributesRecord(raw.attributes);
  const attributes =
    Object.keys(fromRecord).length > 0
      ? fromRecord
      : Array.isArray((raw as unknown as { attributeValues?: unknown }).attributeValues)
        ? normalizeAttributesFromArray(
            (raw as unknown as { attributeValues: unknown[] }).attributeValues
          )
        : {};

  const rawRecord = raw as ProductVariant & { variantName?: string };
  return {
    ...raw,
    variantCode: raw.variantCode?.trim() ?? "",
    name:
      (typeof rawRecord.variantName === "string"
        ? rawRecord.variantName
        : raw.name)?.trim() ?? "",
    attributes,
    attributeDetails: normalizeAttributeDetails(raw.attributeDetails),
    productId: raw.productId ?? raw.product?._id ?? "",
  };
}

function normalizeAttributesFromArray(items: unknown[]): Record<string, VariantAttributeValue> {
  const out: Record<string, VariantAttributeValue> = {};
  for (const item of items) {
    if (item == null || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const code =
      typeof row.code === "string"
        ? row.code
        : typeof row.attributeCode === "string"
          ? row.attributeCode
          : "";
    const value = normalizeAttributeValue(row.value);
    if (code && value !== undefined) {
      out[code] = value;
    }
  }
  return out;
}

export function normalizeVariantProductOption(raw: VariantProductOption): VariantProductOption {
  return {
    ...raw,
    name: raw.name?.trim() ?? "",
    productCode: raw.productCode?.trim() ?? "",
  };
}

function normalizeDependsOn(raw: unknown): VariantSpecificationAttribute["dependsOn"] {
  if (raw == null || typeof raw !== "object") return undefined;
  const row = raw as Record<string, unknown>;
  const attributeCode =
    typeof row.attributeCode === "string"
      ? row.attributeCode
      : typeof row.code === "string"
        ? row.code
        : "";
  const valuesRaw = row.values ?? row.optionValues;
  const values = Array.isArray(valuesRaw)
    ? valuesRaw.filter((item): item is string => typeof item === "string")
    : [];
  if (!attributeCode || values.length === 0) return undefined;
  return { attributeCode, values };
}

function normalizeVariantSpecificationAttribute(raw: unknown): VariantSpecificationAttribute | undefined {
  if (raw == null || typeof raw !== "object") return undefined;
  const base = normalizeProductSpecification({
    _id: "",
    categoryId: "",
    subcategoryId: "",
    status: "active",
    attributes: [raw as ProductSpecification["attributes"][number]],
    createdAt: "",
    updatedAt: "",
  }).attributes[0];
  if (!base) return undefined;
  const record = raw as Record<string, unknown>;
  const allowedValues = Array.isArray(record.allowedValues)
    ? record.allowedValues.filter((item): item is number => typeof item === "number")
    : Array.isArray(record.availableValues)
      ? record.availableValues.filter((item): item is number => typeof item === "number")
      : undefined;
  return {
    ...base,
    allowedValues: allowedValues?.length ? allowedValues : undefined,
    dependsOn: normalizeDependsOn(record.dependsOn ?? record.depends_on),
  };
}

export function normalizeVariantSpecificationsConfig(
  productId: string,
  raw: unknown
): VariantSpecificationsConfig {
  if (raw == null || typeof raw !== "object") {
    return { productId, attributes: [] };
  }
  const record = raw as Record<string, unknown>;
  const attributesRaw = record.attributes ?? record.fields;
  const attributes = Array.isArray(attributesRaw)
    ? attributesRaw
        .map((item) => normalizeVariantSpecificationAttribute(item))
        .filter((item): item is VariantSpecificationAttribute => item != null && item.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label))
    : [];

  return { productId, attributes };
}

/** Build API body — attribute values keyed by specification `code`. */
export function toApiVariantAttributesBody(
  attributes: Record<string, VariantAttributeValue>
): Record<string, VariantAttributeValue> {
  const body: Record<string, VariantAttributeValue> = {};
  for (const [code, value] of Object.entries(attributes)) {
    if (value === "" || value === null || value === undefined) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    body[code] = value;
  }
  return body;
}

export function variantAttributesSummary(
  variant: ProductVariant,
  maxLength = 120
): string {
  const details = variant.attributeDetails;
  if (details?.length) {
    const text = details.map((item) => item.displayValue).join(", ");
    return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
  }
  const values = Object.values(variant.attributes);
  if (!values.length) return "—";
  const text = values.map((item) => (Array.isArray(item) ? item.join(", ") : String(item))).join(", ");
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

export function specificationConfigFromProductSpecification(
  productId: string,
  spec: ProductSpecification
): VariantSpecificationsConfig {
  return normalizeVariantSpecificationsConfig(productId, {
    attributes: spec.attributes.filter((attribute) => attribute.isActive),
  });
}