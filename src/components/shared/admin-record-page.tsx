import Link from "next/link";
import type { ReactNode } from "react";
import { HiChevronLeft } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

interface AdminRecordPageProps {
  title: string;
  description?: string;
  backHref: string;
  /** Screen-reader label for the back control (icon only in the UI). */
  backAriaLabel?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Full-page create / edit / view shell for admin resources (replaces modal forms). */
export function AdminRecordPage({
  title,
  description,
  backHref,
  backAriaLabel = "Back to list",
  actions,
  children,
  className,
}: AdminRecordPageProps) {
  return (
    <div className={cn("admin-record-page", className)}>
      <header className="admin-list-page-header admin-record-page-header">
        <div className="admin-record-page-title-row min-w-0">
          <Link href={backHref} className="admin-record-back" aria-label={backAriaLabel}>
            <HiChevronLeft className="admin-record-back-icon" aria-hidden />
          </Link>
          <div className="admin-list-page-heading min-w-0">
            <h1 className="admin-list-page-title">{title}</h1>
            {description ? <p className="admin-list-page-description">{description}</p> : null}
          </div>
        </div>
        {actions ? <div className="admin-list-page-actions">{actions}</div> : null}
      </header>

      <div className="admin-record-page-body">{children}</div>
    </div>
  );
}

interface AdminRecordFieldProps {
  label: string;
  value?: ReactNode;
  className?: string;
}

export function AdminRecordField({ label, value, className }: AdminRecordFieldProps) {
  return (
    <div className={cn("admin-record-field", className)}>
      <dt className="admin-record-field-label">{label}</dt>
      <dd className="admin-record-field-value">{value ?? "—"}</dd>
    </div>
  );
}

export function AdminRecordFieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("admin-record-field-grid", className)}>{children}</dl>;
}

/** Full-width content shell for record view / create / edit forms. */
export function AdminRecordPanel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("admin-record-panel", className)}>{children}</div>;
}

export function AdminRecordFormGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("admin-record-form-grid", className)}>{children}</div>;
}