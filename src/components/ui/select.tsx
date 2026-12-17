"use client";

import { forwardRef, type SelectHTMLAttributes } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError, children, disabled, ...props }, ref) => (
    <div
      className={cn(
        "admin-select-wrap",
        hasError && "admin-select-wrap--error",
        disabled && "admin-select-wrap--disabled"
      )}
    >
      <select
        ref={ref}
        disabled={disabled}
        className={cn("admin-select", className)}
        {...props}
      >
        {children}
      </select>
      <HiChevronDown className="admin-select-chevron" aria-hidden />
    </div>
  )
);

Select.displayName = "Select";