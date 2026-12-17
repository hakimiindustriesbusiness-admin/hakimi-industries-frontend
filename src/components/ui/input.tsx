"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-[var(--radius-md)] border bg-[var(--input-bg)] px-3 text-sm text-[var(--admin-foreground)] placeholder:text-[var(--admin-muted)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--input-focus-ring)]",
        hasError ? "border-[var(--admin-danger)]" : "border-[var(--input-border)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);

Input.displayName = "Input";