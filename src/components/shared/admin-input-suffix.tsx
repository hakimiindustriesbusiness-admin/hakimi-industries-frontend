"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

export interface AdminInputSuffixProps extends InputProps {
  suffix: string;
}

export const AdminInputSuffix = forwardRef<HTMLInputElement, AdminInputSuffixProps>(
  function AdminInputSuffix({ suffix, className, hasError, disabled, ...props }, ref) {
    return (
      <div
        className={cn(
          "admin-input-suffix",
          hasError && "admin-input-suffix--error",
          disabled && "admin-input-suffix--disabled"
        )}
      >
        <Input
          ref={ref}
          className={cn("admin-input-suffix__input", className)}
          hasError={hasError}
          disabled={disabled}
          {...props}
        />
        <span className="admin-input-suffix__text" aria-hidden>
          {suffix}
        </span>
      </div>
    );
  }
);