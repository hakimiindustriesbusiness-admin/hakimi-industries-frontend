"use client";

import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { emptySpecificationOption } from "@/features/admin/products/specifications/schemas/product-specification.schema";
import type { SpecificationOption } from "@/features/admin/products/specifications/types/product-specification.types";
import { cn } from "@/lib/utils/cn";

interface SpecificationOptionsEditorProps {
  label?: string;
  value: SpecificationOption[];
  onChange: (next: SpecificationOption[]) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function SpecificationOptionsEditor({
  label = "Options",
  value,
  onChange,
  disabled,
  error,
  className,
}: SpecificationOptionsEditorProps) {
  const addOption = () => {
    onChange([...value, emptySpecificationOption()]);
  };

  const updateOption = (index: number, patch: Partial<SpecificationOption>) => {
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeOption = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className={cn("admin-spec-options-editor", className)}>
      <div className="admin-spec-options-editor-head">
        <p className="admin-spec-options-editor-label">{label}</p>
        <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={addOption}>
          <HiOutlinePlus className="h-4 w-4" aria-hidden />
          Add option
        </Button>
      </div>
      {error ? <p className="admin-spec-field-error">{error}</p> : null}
      <ul className="admin-spec-options-list">
        {value.map((option, index) => (
          <li key={`option-${index}`} className="admin-spec-options-row admin-spec-options-row--card">
            <FormField label="Label" className="admin-spec-options-field">
              <Input
                value={option.label}
                disabled={disabled}
                maxLength={120}
                placeholder="e.g. red"
                onChange={(event) => updateOption(index, { label: event.target.value })}
              />
            </FormField>
            <FormField label="Display label" className="admin-spec-options-field">
              <Input
                value={option.displayLabel}
                disabled={disabled}
                maxLength={120}
                placeholder="e.g. Red"
                onChange={(event) => updateOption(index, { displayLabel: event.target.value })}
              />
            </FormField>
            <FormField label="Value" className="admin-spec-options-field">
              <Input
                value={option.value}
                disabled={disabled}
                maxLength={120}
                placeholder="e.g. RED"
                onChange={(event) => updateOption(index, { value: event.target.value })}
              />
            </FormField>
            <button
              type="button"
              className="admin-spec-options-remove"
              disabled={disabled || value.length <= 1}
              aria-label={`Remove option ${index + 1}`}
              onClick={() => removeOption(index)}
            >
              <HiOutlineTrash className="h-4 w-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}