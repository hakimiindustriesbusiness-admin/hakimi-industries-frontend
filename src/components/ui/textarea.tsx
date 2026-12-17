"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-24 w-full rounded-[var(--radius-md)] border bg-[var(--input-bg)] px-3 py-2 text-sm text-[var(--admin-foreground)] placeholder:text-[var(--admin-muted)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--input-focus-ring)]",
        hasError ? "border-[var(--admin-danger)]" : "border-[var(--input-border)]",
        className
      )}
      {...props}
    />
  )
);

Textarea.displayName = "Textarea";