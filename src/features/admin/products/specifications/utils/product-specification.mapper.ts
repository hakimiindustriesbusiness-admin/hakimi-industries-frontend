import type {
  CreateProductSpecificationApiBody,
  CreateProductSpecificationPayload,
  ProductSpecification,
  SpecificationAttribute,
  SpecificationAttributeInput,
  SpecificationAttributeWrite,
  SpecificationFieldType,
  SpecificationOption,
  UpdateProductSpecificationApiBody,
  UpdateProductSpecificationPayload,
} from "@/features/admin/products/specifications/types/product-specification.types";
import { SPECIFICATION_TYPES_WITH_OPTIONS } from "@/lib/constants/product-specifications.constants";

const FIELD_TYPES: SpecificationFieldType[] = [
  "text",
  "number",
  "select",
  "multiselect",
  "boolean",
  "textarea",
];

function normalizeOption(raw: unknown): SpecificationOption | undefined {
  if (raw == null || typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  const label = typeof record.label === "string" ? record.label.trim() : "";
  const value = typeof record.value === "string" ? record.value.trim() : "";
  const displayLabelRaw =
    typeof record.displayLabel === "string"
      ? record.displayLabel.trim()
      : typeof record.display_label === "string"
        ? record.display_label.trim()
        : "";
  const displayLabel = displayLabelRaw || label;
  if (!label || !value || !displayLabel) return undefined;
  return { label, displayLabel, value };
}

function normalizeAttribute(raw: unknown, index: number): SpecificationAttribute | undefined {
  if (raw == null || typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  const label = typeof record.label === "string" ? record.label.trim() : "";
  const code = typeof record.code === "string" ? record.code.trim() : "";
  const typeRaw = typeof record.type === "string" ? record.type : "text";
  const type = FIELD_TYPES.includes(typeRaw as SpecificationFieldType)
    ? (typeRaw as SpecificationFieldType)
    : "text";
  const sortOrderRaw = record.sortOrder;
  const sortOrder =
    typeof sortOrderRaw === "number" && Number.isFinite(sortOrderRaw) ? sortOrderRaw : index + 1;

  const options = Array.isArray(record.options)
    ? record.options
        .map((item) => normalizeOption(item))
        .filter((item): item is SpecificationOption => item != null)
    : undefined;

  if (!label || !code) return undefined;

  return {
    label,
    code,
    type,
    required: Boolean(record.required),
    isActive: record.isActive === false ? false : true,
    sortOrder,
    placeholder: typeof record.placeholder === "string" ? record.placeholder : undefined,
    unit: typeof record.unit === "string" ? record.unit : undefined,
    minLength: typeof record.minLength === "number" ? record.minLength : undefined,
    maxLength: typeof record.maxLength === "number" ? record.maxLength : undefined,
    min: typeof record.min === "number" ? record.min : undefined,
    max: typeof record.max === "number" ? record.max : undefined,
    options,
  };
}

export function normalizeProductSpecification(raw: ProductSpecification): ProductSpecification {
  const attributes = Array.isArray(raw.attributes)
    ? raw.attributes
        .map((item, index) => normalizeAttribute(item, index))
        .filter((item): item is SpecificationAttribute => item != null)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code))
    : [];

  const status = raw.status === "inactive" ? "inactive" : "active";

  return {
    ...raw,
    _id: String(raw._id),
    categoryId: String(raw.categoryId),
    subcategoryId: String(raw.subcategoryId),
    status,
    attributes,
  };
}

function trimAttributeForApi(attribute: SpecificationAttributeInput): SpecificationAttributeWrite {
  const base: SpecificationAttributeWrite = {
    label: attribute.label.trim(),
    type: attribute.type,
    required: attribute.required,
    isActive: attribute.isActive,
    sortOrder: attribute.sortOrder,
  };

  if (attribute.placeholder?.trim()) base.placeholder = attribute.placeholder.trim();
  if (attribute.unit?.trim()) base.unit = attribute.unit.trim();
  if (attribute.min != null) base.min = attribute.min;
  if (attribute.max != null) base.max = attribute.max;

  if (SPECIFICATION_TYPES_WITH_OPTIONS.has(attribute.type)) {
    base.options = (attribute.options ?? []).map((option) => ({
      label: option.label.trim(),
      displayLabel: option.displayLabel.trim(),
      value: option.value.trim(),
    }));
  }

  return base;
}

export function toApiCreateProductSpecificationBody(
  payload: CreateProductSpecificationPayload
): CreateProductSpecificationApiBody {
  return {
    categoryId: payload.categoryId,
    subcategoryId: payload.subcategoryId,
    status: payload.status ?? "active",
    attributes: payload.attributes
      .filter((attribute) => attribute.isActive)
      .map((attribute) => trimAttributeForApi(attribute)),
  };
}

export function toApiUpdateProductSpecificationBody(
  payload: UpdateProductSpecificationPayload
): UpdateProductSpecificationApiBody {
  const body: UpdateProductSpecificationApiBody = {};
  if (payload.categoryId !== undefined) body.categoryId = payload.categoryId;
  if (payload.subcategoryId !== undefined) body.subcategoryId = payload.subcategoryId;
  if (payload.status !== undefined) body.status = payload.status;
  if (payload.attributes !== undefined) {
    body.attributes = payload.attributes
      .filter((attribute) => attribute.isActive)
      .map((attribute) => trimAttributeForApi(attribute));
  }
  return body;
}

export function specificationCounts(attributes: SpecificationAttribute[]) {
  const active = attributes.filter((attribute) => attribute.isActive);
  return {
    total: active.length,
    required: active.filter((attribute) => attribute.required).length,
    inactive: attributes.length - active.length,
  };
}

export function specificationActiveFieldLabels(attributes: SpecificationAttribute[]): string {
  const labels = attributes
    .filter((attribute) => attribute.isActive && attribute.label.trim())
    .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label))
    .map((attribute) => attribute.label.trim());
  return labels.length > 0 ? labels.join(", ") : "—";
}