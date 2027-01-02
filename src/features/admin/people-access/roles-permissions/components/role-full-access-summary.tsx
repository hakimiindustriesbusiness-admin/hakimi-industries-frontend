import { HiOutlineShieldCheck } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

const DEFAULT_FULL_ACCESS_DESCRIPTION =
  "Every admin module is available for this role without per-module restrictions.";

interface RoleFullAccessSummaryProps {
  className?: string;
  variant?: "default" | "compact";
  description?: string;
}

export function RoleFullAccessSummary({
  className,
  variant = "default",
  description = DEFAULT_FULL_ACCESS_DESCRIPTION,
}: RoleFullAccessSummaryProps) {
  return (
    <div
      className={cn(
        "admin-role-full-access-summary",
        variant === "compact" && "admin-role-full-access-summary--compact",
        className
      )}
      role="status"
    >
      <span className="admin-role-full-access-summary__icon" aria-hidden>
        <HiOutlineShieldCheck />
      </span>
      <div className="admin-role-full-access-summary__body">
        <p className="admin-role-full-access-summary__title">Full Access to all modules</p>
        <p className="admin-role-full-access-summary__description">{description}</p>
      </div>
    </div>
  );
}