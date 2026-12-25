"use client";

import { useMemo } from "react";
import { AdminInputSuffix } from "@/components/shared/admin-input-suffix";
import { AdminMultiSelect } from "@/components/shared/admin-multi-select";
import { AdminSelect } from "@/components/shared/admin-select";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type {
  VariantAttributeValue,
  VariantSpecificationAttribute,
} from "@/features/admin/products/variants/types/product-variant.types";
import {
  filterSelectOptions,
  isVariantAttributeVisible,
  optionDisplayLabel,
  valueNotInCurrentOptions,
} from "@/features/admin/products/variants/utils/variant-attribute-form.utils";

interface VariantAttributesFormProps {
  attributes: VariantSpecificationAttribute[];
  values: Record<string, VariantAttributeValue>;
  errors?: Record<string, string>;
  disabled?: boolean;
  onChange: (code: string, value: VariantAttributeValue) => void;
}

export function VariantAttributesForm({
  attributes,
  values,
  errors,
  disabled,
  onChange,
}: VariantAttributesFormProps) {
  const visibleAttributes = useMemo(
    () => attributes.filter((attribute) => isVariantAttributeVisible(attribute, values)),
    [attributes, values]
  );

  if (attributes.length === 0) {
    return (
      <p className="admin-spec-view-empty">
        No specification attributes are configured for this product&apos;s subcategory.
      </p>
    );
  }

  return (
    <div className="admin-record-form-grid admin-variant-attributes-form">
      {visibleAttributes.map((attribute) => {
        const code = attribute.code;
        const error = errors?.[code];
        const rawValue = values[code];
        const stale =
          rawValue !== undefined &&
          rawValue !== "" &&
          valueNotInCurrentOptions(attribute, rawValue, values);

        return (
          <FormField
            key={code}
            className={attribute.type === "textarea" ? "admin-record-form-span-full" : undefined}
            label={attribute.required ? `${attribute.label} *` : attribute.label}
            error={error}
            hint={
              stale
                ? "Saved value is no longer available in the current configuration. Choose a valid option to save."
                : undefined
            }
          >
            {renderControl(attribute, rawValue, values, disabled, (next) => onChange(code, next))}
            {stale ? (
              <p className="admin-variant-attribute-stale" role="status">
                Current value:{" "}
                <strong>
                  {Array.isArray(rawValue) ? rawValue.join(", ") : String(rawValue)}
                </strong>
              </p>
            ) : null}
          </FormField>
        );
      })}
    </div>
  );
}

function renderControl(
  attribute: VariantSpecificationAttribute,
  rawValue: VariantAttributeValue | undefined,
  allValues: Record<string, VariantAttributeValue>,
  disabled: boolean | undefined,
  onChange: (value: VariantAttributeValue) => void
) {
  const placeholder = attribute.placeholder?.trim() || undefined;

  switch (attribute.type) {
    case "textarea":
      return (
        <Textarea
          value={rawValue != null ? String(rawValue) : ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={3}
        />
      );
    case "text":
      return (
        <Input
          value={rawValue != null ? String(rawValue) : ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
        />
      );
    case "number": {
      if (attribute.allowedValues?.length) {
        const options = attribute.allowedValues.map((value) => ({
          value: String(value),
          label: attribute.unit ? `${value} ${attribute.unit}` : String(value),
        }));
        return (
          <AdminSelect
            value={rawValue != null ? String(rawValue) : ""}
            onChange={(event) =>
              onChange(event.target.value === "" ? "" : Number(event.target.value))
            }
            options={options}
            placeholder="Select value"
            disabled={disabled}
          />
        );
      }
      if (attribute.unit) {
        return (
          <AdminInputSuffix
            type="number"
            suffix={attribute.unit}
            value={rawValue != null ? String(rawValue) : ""}
            onChange={(event) =>
              onChange(event.target.value === "" ? "" : Number(event.target.value))
            }
            placeholder={placeholder}
            disabled={disabled}
            min={attribute.min}
            max={attribute.max}
          />
        );
      }
      return (
        <Input
          type="number"
          value={rawValue != null ? String(rawValue) : ""}
          onChange={(event) =>
            onChange(event.target.value === "" ? "" : Number(event.target.value))
          }
          placeholder={placeholder}
          disabled={disabled}
          min={attribute.min}
          max={attribute.max}
        />
      );
    }
    case "select": {
      const options = filterSelectOptions(attribute, attribute.options, allValues).map(
        (option) => ({
          value: option.value,
          label: optionDisplayLabel(option),
        })
      );
      return (
        <AdminSelect
          value={rawValue != null ? String(rawValue) : ""}
          onChange={(event) => onChange(event.target.value)}
          options={options}
          placeholder="Select option"
          disabled={disabled}
        />
      );
    }
    case "multiselect": {
      const options = filterSelectOptions(attribute, attribute.options, allValues).map(
        (option) => ({
          value: option.value,
          label: optionDisplayLabel(option),
        })
      );
      const selected = Array.isArray(rawValue)
        ? rawValue
        : rawValue != null && rawValue !== ""
          ? [String(rawValue)]
          : [];
      return (
        <AdminMultiSelect
          options={options}
          values={selected}
          onChange={onChange}
          placeholder="Select options"
          disabled={disabled}
        />
      );
    }
    case "boolean":
      return (
        <Switch
          checked={Boolean(rawValue)}
          onCheckedChange={(checked) => onChange(checked)}
          disabled={disabled}
          label={attribute.label}
        />
      );
    default:
      return (
        <Input
          value={rawValue != null ? String(rawValue) : ""}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
        />
      );
  }
}