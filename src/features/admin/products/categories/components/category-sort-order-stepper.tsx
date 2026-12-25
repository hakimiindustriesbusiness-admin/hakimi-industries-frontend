"use client";

import { HiOutlineMinus, HiOutlinePlus } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

const SORT_ORDER_MIN = 1;

export function bumpSortOrderUp(current: number): number {
  const safe = Number.isFinite(current) ? current : SORT_ORDER_MIN;
  return Math.min(safe + 1, 9999);
}

export function bumpSortOrderDown(current: number): number {
  const safe = Number.isFinite(current) ? current : SORT_ORDER_MIN;
  return Math.max(safe - 1, SORT_ORDER_MIN);
}

interface CategorySortOrderStepperProps {
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  size?: "default" | "compact";
  className?: string;
}

export function CategorySortOrderStepper({
  value,
  onChange,
  disabled = false,
  size = "default",
  className,
}: CategorySortOrderStepperProps) {
  return (
    <div
      className={cn(
        "admin-sort-order-stepper",
        size === "compact" && "admin-sort-order-stepper--compact",
        className
      )}
      role="group"
      aria-label="Adjust sort order"
    >
      <button
        type="button"
        className="admin-sort-order-stepper-btn"
        aria-label="Decrease sort order"
        disabled={disabled || value <= SORT_ORDER_MIN}
        onClick={() => onChange(bumpSortOrderDown(value))}
      >
        <HiOutlineMinus className="admin-sort-order-stepper-icon" aria-hidden />
      </button>
      <button
        type="button"
        className="admin-sort-order-stepper-btn"
        aria-label="Increase sort order"
        disabled={disabled || value >= 9999}
        onClick={() => onChange(bumpSortOrderUp(value))}
      >
        <HiOutlinePlus className="admin-sort-order-stepper-icon" aria-hidden />
      </button>
    </div>
  );
}