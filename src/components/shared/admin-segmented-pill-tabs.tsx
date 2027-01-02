"use client";

import type { ComponentType, CSSProperties } from "react";
import { cn } from "@/lib/utils/cn";

export interface AdminSegmentedPillTabOption<T extends string> {
  value: T;
  label: string;
  icon?: ComponentType<{ className?: string }>;
}

interface AdminSegmentedPillTabsProps<T extends string> {
  value: T;
  options: readonly AdminSegmentedPillTabOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Accessible name for the tablist. */
  ariaLabel: string;
  className?: string;
  /** Extra width for longer labels (e.g. website media display mode). */
  wide?: boolean;
  /** Stretch the track to 100% of the container (equal-width segments). */
  fill?: boolean;
}

/** Pill switch (navy track + gold sliding thumb) — enquiry Existing/New, website media, etc. */
export function AdminSegmentedPillTabs<T extends string>({
  value,
  options,
  onChange,
  disabled,
  ariaLabel,
  className,
  wide,
  fill,
}: AdminSegmentedPillTabsProps<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const count = Math.max(2, options.length);

  const trackStyle = {
    "--segmented-count": count,
    "--segmented-active-index": activeIndex,
  } as CSSProperties;

  return (
    <div
      className={cn(
        "admin-segmented-pill-tabs",
        wide && "admin-segmented-pill-tabs--wide",
        fill && "admin-segmented-pill-tabs--fill",
        count === 3 && "admin-segmented-pill-tabs--triple",
        className
      )}
      style={trackStyle}
      role="tablist"
      aria-label={ariaLabel}
    >
      <span className="admin-segmented-pill-tabs__thumb" aria-hidden />
      {options.map((option) => {
        const active = value === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            className={cn(
              "admin-segmented-pill-tabs__btn",
              active && "admin-segmented-pill-tabs__btn--active"
            )}
            onClick={() => onChange(option.value)}
          >
            <span className="admin-segmented-pill-tabs__inner">
              {Icon ? <Icon className="admin-segmented-pill-tabs__icon" aria-hidden /> : null}
              <span className="admin-segmented-pill-tabs__label">{option.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}