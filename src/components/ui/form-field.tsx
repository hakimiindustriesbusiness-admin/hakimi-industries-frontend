import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-[var(--admin-foreground)]">
        {label}
        {required && <span className="text-[var(--admin-danger)]"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-[var(--admin-muted)]">{hint}</p>}
      {error && <p className="text-xs text-[var(--admin-danger)]">{error}</p>}
    </div>
  );
}