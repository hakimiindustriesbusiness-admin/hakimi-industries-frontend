import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const variants = {
  default: "bg-[var(--admin-muted-surface)] text-[var(--admin-foreground)]",
  success: "bg-emerald-50 text-[var(--admin-success)]",
  warning: "bg-amber-50 text-[var(--admin-warning)]",
  danger: "bg-red-50 text-[var(--admin-danger)]",
  info: "bg-blue-50 text-[var(--admin-info)]",
  gold: "bg-amber-50 text-[var(--brand-secondary)]",
  sidebar: "bg-[var(--admin-sidebar)] text-[var(--admin-sidebar-foreground)]",
} as const;

export type BadgeVariant = keyof typeof variants;

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}