"use client";

import type { CSSProperties } from "react";
import {
  HiOutlineBanknotes,
  HiOutlineMinusCircle,
  HiOutlineReceiptPercent,
} from "react-icons/hi2";
import type { QuotationLineItemFormValues } from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import { cn } from "@/lib/utils/cn";

export const QUOTATION_DISCOUNT_TYPE_OPTIONS = [
  {
    value: "none",
    label: "No discount",
    caption: "None",
    icon: HiOutlineMinusCircle,
  },
  {
    value: "percentage",
    label: "Percentage",
    caption: "Percent",
    icon: HiOutlineReceiptPercent,
  },
  {
    value: "fixed",
    label: "Fixed amount",
    caption: "Fixed (₹)",
    icon: HiOutlineBanknotes,
  },
] as const satisfies ReadonlyArray<{
  value: QuotationLineItemFormValues["discountType"];
  label: string;
  caption: string;
  icon: typeof HiOutlineMinusCircle;
}>;

export function QuotationDiscountTypeControl({
  value,
  onChange,
  disabled,
  inputName,
}: {
  value: QuotationLineItemFormValues["discountType"];
  onChange: (next: QuotationLineItemFormValues["discountType"]) => void;
  disabled?: boolean;
  inputName: string;
}) {
  const activeIndex = Math.max(
    0,
    QUOTATION_DISCOUNT_TYPE_OPTIONS.findIndex((option) => option.value === value)
  );

  const trackStyle = {
    "--quotation-segment-active-index": activeIndex,
  } as CSSProperties;

  return (
    <div
      className="admin-quotation-segment-tabs admin-quotation-segment-tabs--cols-3 admin-quotation-segment-tabs--discount"
      style={trackStyle}
      role="radiogroup"
      aria-label="Discount type"
    >
      <div className="admin-quotation-segment-tabs__thumb" aria-hidden />
      {QUOTATION_DISCOUNT_TYPE_OPTIONS.map((option) => {
        const isActive = value === option.value;
        const Icon = option.icon;
        return (
          <label
            key={option.value}
            className={cn(
              "admin-quotation-segment-tabs__option",
              isActive && "admin-quotation-segment-tabs__option--active"
            )}
          >
            <input
              type="radio"
              className="admin-quotation-segment-tabs__input"
              name={inputName}
              disabled={disabled}
              checked={isActive}
              aria-label={option.label}
              onChange={() => onChange(option.value)}
            />
            <span className="admin-quotation-segment-tabs__content">
              <Icon className="admin-quotation-segment-tabs__icon" aria-hidden />
              <span className="admin-quotation-segment-tabs__text">
                <span className="admin-quotation-segment-tabs__caption">{option.caption}</span>
                <span className="admin-quotation-segment-tabs__label">{option.label}</span>
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}