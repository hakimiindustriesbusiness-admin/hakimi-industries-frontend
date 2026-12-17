import Link from "next/link";
import { HiOutlineChevronRight } from "react-icons/hi2";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1">
            {index > 0 && <HiOutlineChevronRight className="h-3.5 w-3.5 text-[var(--admin-muted)]" />}
            {item.href && !isLast ? (
              <Link href={item.href} className="hover:text-[var(--brand-secondary)]">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "font-medium text-[var(--admin-foreground)]" : undefined}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}