import type { ReactNode } from "react";
import { AdminRecordViewSectionHeading } from "@/components/shared/admin-record-page";
import { cn } from "@/lib/utils/cn";

interface ProductFormSectionProps {
  title: string;
  description?: string;
  /** Renders beside the section title (e.g. Add attribute). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ProductFormSection({
  title,
  description,
  actions,
  children,
  className,
}: ProductFormSectionProps) {
  return (
    <section className={cn("admin-product-form-section", className)}>
      <header
        className={cn(
          "admin-product-form-section-header",
          actions && "admin-product-form-section-header--with-actions"
        )}
      >
        <div className="admin-product-form-section-header-main">
          <AdminRecordViewSectionHeading>{title}</AdminRecordViewSectionHeading>
          {description ? (
            <p className="admin-product-form-section-description">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="admin-product-form-section-actions">{actions}</div> : null}
      </header>
      {children}
    </section>
  );
}