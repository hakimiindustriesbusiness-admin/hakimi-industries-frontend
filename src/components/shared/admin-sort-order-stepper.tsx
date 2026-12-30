"use client";

import { HiOutlineMinus, HiOutlinePlus } from "react-icons/hi2";
import {
  ADMIN_SORT_ORDER_MAX,
  ADMIN_SORT_ORDER_MIN_ONE,
  bumpSortOrderDown,
  bumpSortOrderUp,
} from "@/lib/utils/admin-sort-order.utils";
import { cn } from "@/lib/utils/cn";

export { bumpSortOrderDown, bumpSortOrderUp } from "@/lib/utils/admin-sort-order.utils";

interface AdminSortOrderStepperProps {
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  size?: "default" | "compact";
  className?: string;
  min?: number;
  max?: number;
}

export function AdminSortOrderStepper({
  value,
  onChange,
  disabled = false,
  size = "default",
  className,
  min = ADMIN_SORT_ORDER_MIN_ONE,
  max = ADMIN_SORT_ORDER_MAX,
}: AdminSortOrderStepperProps) {
  const stepOptions = { min, max };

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
        disabled={disabled || value <= min}
        onClick={() => onChange(bumpSortOrderDown(value, stepOptions))}
      >
        <HiOutlineMinus className="admin-sort-order-stepper-icon" aria-hidden />
      </button>
      <button
        type="button"
        className="admin-sort-order-stepper-btn"
        aria-label="Increase sort order"
        disabled={disabled || value >= max}
        onClick={() => onChange(bumpSortOrderUp(value, stepOptions))}
      >
        <HiOutlinePlus className="admin-sort-order-stepper-icon" aria-hidden />
      </button>
    </div>
  );
}