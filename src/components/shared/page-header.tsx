import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

/** @deprecated Prefer `AdminListPage` for list screens. */
export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("admin-list-page-header mb-4", className)}>
      <div className="admin-list-page-heading min-w-0">
        <h1 className="admin-list-page-title">{title}</h1>
        {description && <p className="admin-list-page-description">{description}</p>}
      </div>
      {actions && <div className="admin-list-page-actions">{actions}</div>}
    </div>
  );
}