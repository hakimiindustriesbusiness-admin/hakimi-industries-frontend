"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils/cn";
import {
  AdminDropdownSelect,
  type AdminDropdownOption,
  type AdminDropdownSelectProps,
} from "@/components/shared/admin-dropdown";

export type AdminSelectOption = AdminDropdownOption;

export interface AdminSelectProps extends AdminDropdownSelectProps {
  options: readonly AdminSelectOption[];
}

export const AdminSelect = forwardRef<HTMLSelectElement, AdminSelectProps>(function AdminSelect(
  { options, placeholder, isLoading = false, loadingLabel = "Loading…", className, value, defaultValue, disabled, ...props },
  ref
) {
  const emptyLabel = isLoading ? loadingLabel : placeholder;
  const hasEmptyOption = emptyLabel != null && emptyLabel.length > 0;
  const selectedValue =
    value !== undefined && value !== null
      ? String(value)
      : defaultValue !== undefined && defaultValue !== null
        ? String(defaultValue)
        : undefined;
  const placeholderActive = hasEmptyOption && (selectedValue === "" || selectedValue === undefined);

  return (
    <AdminDropdownSelect
      ref={ref}
      options={options}
      placeholder={placeholder}
      isLoading={isLoading}
      loadingLabel={loadingLabel}
      disabled={disabled}
      value={value}
      defaultValue={defaultValue}
      className={cn(placeholderActive && "admin-dropdown--placeholder-active", className)}
      {...props}
    />
  );
});