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

type AdminRecordViewHeadingLevel = 2 | 3;

interface AdminRecordViewSectionHeadingProps {
  children: ReactNode;
  level?: AdminRecordViewHeadingLevel;
  compact?: boolean;
  subdued?: boolean;
  className?: string;
}

/** Accent bar heading for admin record view panels (distinct from field labels). */
export function AdminRecordViewSectionHeading({
  children,
  level = 2,
  compact,
  subdued,
  className,
}: AdminRecordViewSectionHeadingProps) {
  const HeadingTag = level === 3 ? "h3" : "h2";

  return (
    <HeadingTag
      className={cn(
        "admin-record-view-section-heading",
        compact && "admin-record-view-section-heading--compact",
        subdued && "admin-record-view-section-heading--subdued",
        className
      )}
    >
      {children}
    </HeadingTag>
  );
}

interface AdminRecordViewSectionHeaderProps {
  title: string;
  level?: AdminRecordViewHeadingLevel;
  compact?: boolean;
  /** Secondary header inside the same panel (e.g. descriptions below overview). */
  nested?: boolean;
  className?: string;
  children?: ReactNode;
}

export function AdminRecordViewSectionHeader({
  title,
  level = 2,
  compact,
  nested,
  className,
  children,
}: AdminRecordViewSectionHeaderProps) {
  return (
    <header
      className={cn(
        "admin-record-view-section-head",
        nested && "admin-record-view-section-head--nested",
        children == null && "admin-record-view-section-head--solo",
        className
      )}
    >
      <AdminRecordViewSectionHeading level={level} compact={compact}>
        {title}
      </AdminRecordViewSectionHeading>
      {children}
    </header>
  );
}

interface AdminRecordViewSectionProps {
  title: string;
  level?: AdminRecordViewHeadingLevel;
  compact?: boolean;
  headerTrailing?: ReactNode;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}

/** Bordered view block with a shared section header (e.g. image / photo above a field grid). */
export function AdminRecordViewSection({
  title,
  level = 2,
  compact,
  headerTrailing,
  className,
  children,
  "aria-label": ariaLabel,
}: AdminRecordViewSectionProps) {
  return (
    <section className={cn("admin-record-view-section", className)} aria-label={ariaLabel}>
      <AdminRecordViewSectionHeader title={title} level={level} compact={compact}>
        {headerTrailing}
      </AdminRecordViewSectionHeader>
      {children}
    </section>
  );
}

export function AdminRecordViewSectionMeta({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn("admin-record-view-section-meta", className)}>{children}</span>;
}