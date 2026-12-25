import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface AdminListPageProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Standard admin list/detail page shell (title, optional toolbar, content). */
export function AdminListPage({
  title,
  description,
  actions,
  toolbar,
  children,
  className,
}: AdminListPageProps) {
  return (
    <div className={cn("admin-list-page", className)}>
      <header
        className={cn(
          "admin-list-page-header",
          !description && "admin-list-page-header--title-only"
        )}
      >
        <div className="admin-list-page-heading min-w-0">
          <h1 className="admin-list-page-title">{title}</h1>
          {description && <p className="admin-list-page-description">{description}</p>}
        </div>
        {actions && <div className="admin-list-page-actions">{actions}</div>}
      </header>

      {toolbar && <div className="admin-list-page-toolbar">{toolbar}</div>}

      <div className="admin-list-page-body">{children}</div>
    </div>
  );
}