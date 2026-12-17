import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--admin-border)] bg-[var(--admin-muted-surface)]/50 px-6 py-12 text-center",
        className
      )}
    >
      {icon && <div className="mb-4 text-[var(--admin-muted)]">{icon}</div>}
      <h3 className="text-base font-semibold text-[var(--admin-foreground)]">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-[var(--admin-muted)]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}