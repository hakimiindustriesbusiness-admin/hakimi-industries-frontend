import type {
  VariantAttributeValue,
  VariantSpecificationAttribute,
} from "@/features/admin/products/variants/types/product-variant.types";
import type { SpecificationOption } from "@/features/admin/products/specifications/types/product-specification.types";

export function activeVariantSpecificationAttributes(
  attributes: VariantSpecificationAttribute[]
): VariantSpecificationAttribute[] {
  return attributes
    .filter((attribute) => attribute.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
}

export function isVariantAttributeVisible(
  attribute: VariantSpecificationAttribute,
  values: Record<string, VariantAttributeValue>
): boolean {
  const dependsOn = attribute.dependsOn;
  if (!dependsOn?.attributeCode) return true;
  const parent = values[dependsOn.attributeCode];
  if (parent == null || parent === "") return false;
  const parentValue = Array.isArray(parent) ? parent[0] : String(parent);
  return dependsOn.values.includes(parentValue);
}

export function filterSelectOptions(
  attribute: VariantSpecificationAttribute,
  options: SpecificationOption[] | undefined,
  values: Record<string, VariantAttributeValue>
): SpecificationOption[] {
  const base = options ?? attribute.options ?? [];
  if (!attribute.dependsOn) return base;
  const parent = values[attribute.dependsOn.attributeCode];
  if (parent == null) return [];
  const parentValue = Array.isArray(parent) ? parent[0] : String(parent);
  if (!attribute.dependsOn.values.includes(parentValue)) return [];
  return base;
}

export function optionDisplayLabel(option: SpecificationOption): string {
  return option.displayLabel?.trim() || option.label?.trim() || option.value;
}

export function pruneHiddenAttributeValues(
  attributes: VariantSpecificationAttribute[],
  values: Record<string, VariantAttributeValue>
): Record<string, VariantAttributeValue> {
  const next: Record<string, VariantAttributeValue> = {};
  for (const attribute of attributes) {
    if (!isVariantAttributeVisible(attribute, values)) continue;
    const code = attribute.code;
    if (!(code in values)) continue;
    next[code] = values[code];
  }
  return next;
}

export function validateVariantAttributeValues(
  attributes: VariantSpecificationAttribute[],
  values: Record<string, VariantAttributeValue>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const attribute of attributes) {
    if (!attribute.isActive) continue;
    if (!isVariantAttributeVisible(attribute, values)) continue;
    const code = attribute.code;
    const raw = values[code];
    const empty =
      raw === undefined ||
      raw === null ||
      raw === "" ||
      (Array.isArray(raw) && raw.length === 0);

    if (attribute.required && empty) {
      errors[code] = `${attribute.label} is required.`;
      continue;
    }
    if (empty) continue;

    if (attribute.type === "number") {
      const numeric = typeof raw === "number" ? raw : Number(raw);
      if (!Number.isFinite(numeric)) {
        errors[code] = `${attribute.label} must be a number.`;
        continue;
      }
      if (attribute.allowedValues?.length && !attribute.allowedValues.includes(numeric)) {
        errors[code] = `Select a valid ${attribute.label.toLowerCase()}.`;
        continue;
      }
      if (attribute.min != null && numeric < attribute.min) {
        errors[code] = `Minimum value is ${attribute.min}.`;
      }
      if (attribute.max != null && numeric > attribute.max) {
        errors[code] = `Maximum value is ${attribute.max}.`;
      }
    }

    if (attribute.type === "text" || attribute.type === "textarea") {
      const text = String(raw);
      if (attribute.minLength != null && text.length < attribute.minLength) {
        errors[code] = `Minimum length is ${attribute.minLength} characters.`;
      }
      if (attribute.maxLength != null && text.length > attribute.maxLength) {
        errors[code] = `Maximum length is ${attribute.maxLength} characters.`;
      }
    }
  }
  return errors;
}

export function valueNotInCurrentOptions(
  attribute: VariantSpecificationAttribute,
  value: VariantAttributeValue,
  values: Record<string, VariantAttributeValue>
): boolean {
  if (attribute.type === "select") {
    const options = filterSelectOptions(attribute, attribute.options, values);
    const str = String(value);
    return !options.some((option) => option.value === str);
  }
  if (attribute.type === "multiselect") {
    const options = filterSelectOptions(attribute, attribute.options, values);
    const allowed = new Set(options.map((option) => option.value));
    const items = Array.isArray(value) ? value : [String(value)];
    return items.some((item) => !allowed.has(item));
  }
  if (attribute.type === "number" && attribute.allowedValues?.length) {
    const numeric = typeof value === "number" ? value : Number(value);
    return !attribute.allowedValues.includes(numeric);
  }
  return false;
}