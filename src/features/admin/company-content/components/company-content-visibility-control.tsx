"use client";

import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

export function CompanyContentVisibilityControl({
  isVisible,
  onChange,
  disabled,
  ariaLabel = "Display",
}: {
  isVisible: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <div
      className="admin-company-content-visibility-segmented"
      role="tablist"
      aria-label={ariaLabel}
    >
      <span
        className={cn(
          "admin-company-content-visibility-segmented__thumb",
          !isVisible && "admin-company-content-visibility-segmented__thumb--hidden"
        )}
        aria-hidden
      />
      <button
        type="button"
        role="tab"
        aria-selected={isVisible}
        className={cn(
          "admin-company-content-visibility-segmented__btn",
          isVisible && "admin-company-content-visibility-segmented__btn--active"
        )}
        disabled={disabled}
        onClick={() => onChange(true)}
      >
        <span className="admin-company-content-visibility-segmented__inner">
          <HiOutlineEye className="admin-company-content-visibility-segmented__icon" aria-hidden />
          <span className="admin-company-content-visibility-segmented__label">Published</span>
        </span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!isVisible}
        className={cn(
          "admin-company-content-visibility-segmented__btn",
          !isVisible && "admin-company-content-visibility-segmented__btn--active"
        )}
        disabled={disabled}
        onClick={() => onChange(false)}
      >
        <span className="admin-company-content-visibility-segmented__inner">
          <HiOutlineEyeSlash className="admin-company-content-visibility-segmented__icon" aria-hidden />
          <span className="admin-company-content-visibility-segmented__label">Hidden</span>
        </span>
      </button>
    </div>
  );
}