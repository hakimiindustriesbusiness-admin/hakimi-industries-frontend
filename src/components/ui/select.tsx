"use client";

import { forwardRef, type ReactElement, type SelectHTMLAttributes } from "react";
import {
  AdminDropdownSelect,
  type AdminDropdownOption,
} from "@/components/shared/admin-dropdown";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

/** @deprecated Prefer `AdminSelect` with `options`. Maps child `<option>` elements when used. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError, children, disabled, ...props }, ref) => {
    const options: AdminDropdownOption[] = [];
    let placeholder: string | undefined;

    if (children != null) {
      for (const child of Array.isArray(children) ? children : [children]) {
        if (child == null || typeof child !== "object" || !("props" in child)) continue;
        const optionProps = (child as ReactElement).props as {
          value?: string;
          children?: React.ReactNode;
        };
        const value = optionProps.value ?? "";
        const label = String(optionProps.children ?? "");
        if (value === "" && label) {
          placeholder = label;
        } else {
          options.push({ value, label });
        }
      }
    }

    return (
      <AdminDropdownSelect
        ref={ref}
        className={className}
        hasError={hasError}
        disabled={disabled}
        placeholder={placeholder}
        options={options}
        {...props}
      />
    );
  }
);

Select.displayName = "Select";