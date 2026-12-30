"use client";

import { HiOutlineGlobeAlt, HiOutlineLockClosed } from "react-icons/hi2";
import { PACKAGING_UI } from "@/lib/constants/product-packaging.constants";

interface PackagingStorefrontVisibilityIconProps {
  visible: boolean;
  className?: string;
}

export function PackagingStorefrontVisibilityIcon({
  visible,
  className = "inline-flex items-center justify-center",
}: PackagingStorefrontVisibilityIconProps) {
  return (
    <span
      className={className}
      role="img"
      aria-label={visible ? PACKAGING_UI.showOnClientAriaOn : PACKAGING_UI.showOnClientAriaOff}
      title={visible ? PACKAGING_UI.showOnClientAriaOn : PACKAGING_UI.showOnClientAriaOff}
    >
      {visible ? (
        <HiOutlineGlobeAlt
          className="h-[1.125rem] w-[1.125rem] text-[var(--brand-secondary)]"
          aria-hidden
        />
      ) : (
        <HiOutlineLockClosed
          className="h-[1.125rem] w-[1.125rem] text-[var(--admin-muted)]"
          aria-hidden
        />
      )}
    </span>
  );
}