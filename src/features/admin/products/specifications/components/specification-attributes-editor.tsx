"use client";

import { forwardRef, useImperativeHandle, type ReactNode } from "react";
import { HiOutlineArrowDown, HiOutlineArrowUp, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import type { FieldErrors } from "react-hook-form";
import {
  AdminIconActionButton,
  AdminIconActionToolbar,
} from "@/components/shared/admin-icon-actions";
import { AdminSelect } from "@/components/shared/admin-select";
import { cn } from "@/lib/utils/cn";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { SpecificationOptionsEditor } from "@/features/admin/products/specifications/components/specification-options-editor";
import {
  emptySpecificationOption,
  type ProductSpecificationFormValues,
  type SpecificationAttributeFormValues,
} from "@/features/admin/products/specifications/schemas/product-specification.schema";
import {
  SPECIFICATION_FIELD_TYPE_OPTIONS,
  SPECIFICATION_TYPES_WITH_OPTIONS,
} from "@/lib/constants/product-specifications.constants";
import { SPECIFICATION_UI } from "@/lib/constants/specification-ui.constants";

export interface SpecificationAttributesEditorHandle {
  addAttribute: () => void;
}

interface SpecificationAttributesEditorProps {
  attributes: SpecificationAttributeFormValues[];
  onAttributesChange: (next: SpecificationAttributeFormValues[]) => void;
  errors?: FieldErrors<ProductSpecificationFormValues>["attributes"];
  disabled?: boolean;
}

function createEmptyAttribute(sortOrder: number): SpecificationAttributeFormValues {
  return {
    label: "",
    type: "text",
    required: false,
    isActive: true,
    sortOrder,
    placeholder: "",
    unit: "",
    options: [emptySpecificationOption()],
  };
}

function renumberSortOrders(items: SpecificationAttributeFormValues[]) {
  return items.map((item, index) => ({ ...item, sortOrder: index + 1 }));
}

function SpecAttributeSection({
  title,
  children,
  variant = "default",
}: {
  title: string;
  children: ReactNode;
  variant?: "default" | "muted";
}) {
  return (
    <div className="admin-spec-attribute-section">
      <h4 className="admin-spec-attribute-section-title">{title}</h4>
      <div
        className={
          variant === "muted"
            ? "admin-spec-attribute-section-body admin-spec-attribute-section-body--muted"
            : "admin-spec-attribute-section-body"
        }
      >
        {children}
      </div>
    </div>
  );
}

export const SpecificationAttributesEditor = forwardRef<
  SpecificationAttributesEditorHandle,
  SpecificationAttributesEditorProps
>(function SpecificationAttributesEditor(
  { attributes, onAttributesChange, errors, disabled },
  ref
) {
  const updateAt = (index: number, patch: Partial<SpecificationAttributeFormValues>) => {
    onAttributesChange(
      attributes.map((item, i) => {
        if (i !== index) return item;
        const next = { ...item, ...patch };
        if (patch.type != null && !SPECIFICATION_TYPES_WITH_OPTIONS.has(patch.type)) {
          next.options = [];
        }
        if (
          patch.type != null &&
          SPECIFICATION_TYPES_WITH_OPTIONS.has(patch.type) &&
          (next.options?.length ?? 0) < 1
        ) {
          next.options = [emptySpecificationOption()];
        }
        return next;
      })
    );
  };

  const addAtEnd = () => {
    onAttributesChange(
      renumberSortOrders([...attributes, createEmptyAttribute(attributes.length + 1)])
    );
  };

  const insertAfter = (index: number) => {
    const next = [...attributes];
    next.splice(index + 1, 0, createEmptyAttribute(index + 2));
    onAttributesChange(renumberSortOrders(next));
  };

  useImperativeHandle(ref, () => ({ addAttribute: addAtEnd }), [attributes, onAttributesChange]);

  const removeAt = (index: number) => {
    onAttributesChange(renumberSortOrders(attributes.filter((_, i) => i !== index)));
  };

  const moveAt = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= attributes.length) return;
    const next = [...attributes];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onAttributesChange(renumberSortOrders(next));
  };

  const rootMessage =
    errors && !Array.isArray(errors) && typeof errors.message === "string"
      ? errors.message
      : null;

  return (
    <div className="admin-spec-attributes-editor">
      {rootMessage ? <p className="admin-spec-field-error">{rootMessage}</p> : null}
      {attributes.length === 0 ? (
        <div className="admin-spec-attributes-empty">
          <p>
            {SPECIFICATION_UI.noFieldsYet}{" "}
            <strong>{SPECIFICATION_UI.addField}</strong> above or below.
          </p>
          <button
            type="button"
            className="admin-spec-attributes-add admin-spec-attributes-add--inline"
            disabled={disabled}
            onClick={addAtEnd}
          >
            <HiOutlinePlus className="h-4 w-4" aria-hidden />
            {SPECIFICATION_UI.addField}
          </button>
        </div>
      ) : (
        <ul className="admin-spec-attributes-list">
          {attributes.map((attribute, index) => {
            const fieldErrors = Array.isArray(errors) ? errors[index] : undefined;
            const showOptions = SPECIFICATION_TYPES_WITH_OPTIONS.has(attribute.type);
            const showTextLimits = attribute.type === "text" || attribute.type === "textarea";
            const showNumberLimits = attribute.type === "number";
            const showPlaceholder =
              attribute.type === "text" ||
              attribute.type === "textarea" ||
              attribute.type === "number";

            const cardTitle =
              attribute.label.trim() || SPECIFICATION_UI.fieldNumber(index + 1);
            const typeLabel =
              SPECIFICATION_FIELD_TYPE_OPTIONS.find((item) => item.value === attribute.type)
                ?.label ?? attribute.type;

            return (
              <li key={`attr-${index}-${attribute.label || "new"}`}>
                <article className="admin-spec-attribute-card">
                  <div className="admin-spec-attribute-card-top">
                    <div className="admin-spec-attribute-card-title">
                      <span className="admin-spec-attribute-index">#{index + 1}</span>
                      <span className="admin-spec-attribute-card-name">{cardTitle}</span>
                      <Badge variant="gold" className="admin-spec-attribute-type-badge">
                        {typeLabel}
                      </Badge>
                    </div>
                    <AdminIconActionToolbar clustered>
                      <AdminIconActionButton
                        label={SPECIFICATION_UI.moveFieldUp}
                        disabled={disabled || index === 0}
                        onClick={() => moveAt(index, -1)}
                      >
                        <HiOutlineArrowUp className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                      </AdminIconActionButton>
                      <AdminIconActionButton
                        label={SPECIFICATION_UI.moveFieldDown}
                        disabled={disabled || index === attributes.length - 1}
                        onClick={() => moveAt(index, 1)}
                      >
                        <HiOutlineArrowDown className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                      </AdminIconActionButton>
                      <AdminIconActionButton
                        label={SPECIFICATION_UI.removeField(index + 1)}
                        tone="danger"
                        disabled={disabled}
                        onClick={() => removeAt(index)}
                      >
                        <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                      </AdminIconActionButton>
                    </AdminIconActionToolbar>
                  </div>

                  <SpecAttributeSection title="Basics">
                    <div className="admin-spec-attribute-basics">
                      <FormField label="Label" error={fieldErrors?.label?.message} required>
                        <Input
                          value={attribute.label}
                          disabled={disabled}
                          maxLength={120}
                          placeholder="e.g. Size, Color, Weight"
                          onChange={(event) => updateAt(index, { label: event.target.value })}
                        />
                      </FormField>
                      <FormField label="Field type" error={fieldErrors?.type?.message} required>
                        <AdminSelect
                          value={attribute.type}
                          disabled={disabled}
                          options={SPECIFICATION_FIELD_TYPE_OPTIONS.map((item) => ({
                            value: item.value,
                            label: item.label,
                          }))}
                          onChange={(event) =>
                            updateAt(index, {
                              type: event.target.value as SpecificationAttributeFormValues["type"],
                            })
                          }
                        />
                      </FormField>
                    </div>
                    <div className="admin-spec-attribute-toggles" role="group" aria-label="Field options">
                      <div className="admin-spec-attribute-toggle">
                        <Switch
                          checked={attribute.required}
                          disabled={disabled}
                          label="Required field"
                          onCheckedChange={(checked) => updateAt(index, { required: checked })}
                        />
                        <span className="admin-spec-attribute-toggle-label">Required</span>
                      </div>
                      <span className="admin-spec-attribute-toggle-divider" aria-hidden />
                      <div className="admin-spec-attribute-toggle">
                        <Switch
                          checked={attribute.isActive}
                          disabled={disabled}
                          label="Active field"
                          onCheckedChange={(checked) => updateAt(index, { isActive: checked })}
                        />
                        <span className="admin-spec-attribute-toggle-label">Active</span>
                        <span
                          className={cn(
                            "admin-spec-attribute-toggle-state",
                            attribute.isActive
                              ? "admin-spec-attribute-toggle-state--on"
                              : "admin-spec-attribute-toggle-state--off"
                          )}
                        >
                          {attribute.isActive ? "On" : "Off"}
                        </span>
                      </div>
                    </div>
                  </SpecAttributeSection>

                  {showPlaceholder || showTextLimits || showNumberLimits ? (
                    <SpecAttributeSection title="Validation & display">
                      <div className="admin-spec-attribute-settings">
                        {showPlaceholder ? (
                          <FormField
                            label="Placeholder"
                            className="admin-spec-attribute-settings-full"
                            error={undefined}
                          >
                            <Input
                              value={attribute.placeholder ?? ""}
                              disabled={disabled}
                              maxLength={200}
                              onChange={(event) =>
                                updateAt(index, { placeholder: event.target.value })
                              }
                            />
                          </FormField>
                        ) : null}
                        {showNumberLimits ? (
                          <>
                            <FormField label="Unit">
                              <Input
                                value={attribute.unit ?? ""}
                                disabled={disabled}
                                maxLength={32}
                                placeholder="e.g. kg, cm"
                                onChange={(event) => updateAt(index, { unit: event.target.value })}
                              />
                            </FormField>
                            <FormField label="Min value" error={fieldErrors?.min?.message}>
                              <Input
                                type="number"
                                disabled={disabled}
                                value={attribute.min ?? ""}
                                onChange={(event) =>
                                  updateAt(index, {
                                    min:
                                      event.target.value === ""
                                        ? undefined
                                        : Number(event.target.value),
                                  })
                                }
                              />
                            </FormField>
                            <FormField label="Max value" error={fieldErrors?.max?.message}>
                              <Input
                                type="number"
                                disabled={disabled}
                                value={attribute.max ?? ""}
                                onChange={(event) =>
                                  updateAt(index, {
                                    max:
                                      event.target.value === ""
                                        ? undefined
                                        : Number(event.target.value),
                                  })
                                }
                              />
                            </FormField>
                          </>
                        ) : null}
                        {showTextLimits ? (
                          <>
                            <FormField label="Min length" error={fieldErrors?.minLength?.message}>
                              <Input
                                type="number"
                                min={0}
                                disabled={disabled}
                                value={attribute.minLength ?? ""}
                                onChange={(event) =>
                                  updateAt(index, {
                                    minLength:
                                      event.target.value === ""
                                        ? undefined
                                        : Number(event.target.value),
                                  })
                                }
                              />
                            </FormField>
                            <FormField label="Max length" error={fieldErrors?.maxLength?.message}>
                              <Input
                                type="number"
                                min={0}
                                disabled={disabled}
                                value={attribute.maxLength ?? ""}
                                onChange={(event) =>
                                  updateAt(index, {
                                    maxLength:
                                      event.target.value === ""
                                        ? undefined
                                        : Number(event.target.value),
                                  })
                                }
                              />
                            </FormField>
                          </>
                        ) : null}
                      </div>
                    </SpecAttributeSection>
                  ) : null}

                  {showOptions ? (
                    <SpecAttributeSection title="Choices">
                      <SpecificationOptionsEditor
                        className="admin-spec-options-editor--nested"
                        label="Options"
                        value={attribute.options ?? []}
                        disabled={disabled}
                        error={
                          fieldErrors?.options?.message ??
                          (fieldErrors?.options as { root?: { message?: string } } | undefined)
                            ?.root?.message
                        }
                        onChange={(options) => updateAt(index, { options })}
                      />
                    </SpecAttributeSection>
                  ) : null}

                  <div className="admin-spec-attribute-card-footer">
                    <button
                      type="button"
                      className="admin-spec-attribute-insert-below"
                      disabled={disabled}
                      onClick={() => insertAfter(index)}
                    >
                      <HiOutlinePlus className="h-4 w-4" aria-hidden />
                      {SPECIFICATION_UI.addFieldBelow}
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
});