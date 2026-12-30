"use client";

import { HiOutlineCheckBadge, HiOutlineMinusCircle } from "react-icons/hi2";
import { PACKAGING_UI } from "@/lib/constants/product-packaging.constants";

interface PackagingStandardIconProps {
  isStandard: boolean;
  className?: string;
}

export function PackagingStandardIcon({
  isStandard,
  className = "inline-flex items-center justify-center",
}: PackagingStandardIconProps) {
  return (
    <span
      className={className}
      role="img"
      aria-label={isStandard ? PACKAGING_UI.isStandardAriaOn : PACKAGING_UI.isStandardAriaOff}
      title={isStandard ? PACKAGING_UI.isStandardAriaOn : PACKAGING_UI.isStandardAriaOff}
    >
      {isStandard ? (
        <HiOutlineCheckBadge
          className="h-[1.125rem] w-[1.125rem] text-[var(--brand-secondary)]"
          aria-hidden
        />
      ) : (
        <HiOutlineMinusCircle
          className="h-[1.125rem] w-[1.125rem] text-[var(--admin-muted)]"
          aria-hidden
        />
      )}
    </span>
  );
}