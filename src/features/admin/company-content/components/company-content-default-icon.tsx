"use client";

import { HiOutlineMinus, HiStar } from "react-icons/hi2";

export function CompanyContentDefaultIcon({
  isDefault,
  labelWhenDefault = "Default",
  labelWhenNot = "Not default",
}: {
  isDefault: boolean;
  labelWhenDefault?: string;
  labelWhenNot?: string;
}) {
  return (
    <span
      className="inline-flex items-center justify-center"
      role="img"
      aria-label={isDefault ? labelWhenDefault : labelWhenNot}
      title={isDefault ? labelWhenDefault : labelWhenNot}
    >
      {isDefault ? (
        <HiStar className="h-[1.125rem] w-[1.125rem] text-[var(--brand-secondary)]" aria-hidden />
      ) : (
        <HiOutlineMinus className="h-[1.125rem] w-[1.125rem] text-[var(--admin-muted)]" aria-hidden />
      )}
    </span>
  );
}