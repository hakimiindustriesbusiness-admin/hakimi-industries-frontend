"use client";

import type { CSSProperties } from "react";
import { HiOutlinePlusCircle, HiOutlineReceiptPercent } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

const PRICE_GST_BASIS_OPTIONS = [
  {
    priceIncludesGst: false,
    label: "Exclusive of GST",
    caption: "Exclusive",
    icon: HiOutlinePlusCircle,
  },
  {
    priceIncludesGst: true,
    label: "Inclusive of GST",
    caption: "Inclusive",
    icon: HiOutlineReceiptPercent,
  },
] as const;

export function QuotationPriceGstBasisControl({
  priceIncludesGst,
  onChange,
  disabled,
  inputName,
}: {
  priceIncludesGst: boolean;
  onChange: (priceIncludesGst: boolean) => void;
  disabled?: boolean;
  inputName: string;
}) {
  const activeIndex = priceIncludesGst ? 1 : 0;

  const trackStyle = {
    "--quotation-segment-active-index": activeIndex,
  } as CSSProperties;

  return (
    <div
      className="admin-quotation-segment-tabs admin-quotation-segment-tabs--cols-2"
      style={trackStyle}
      role="radiogroup"
      aria-label="Unit price GST basis"
    >
      <div className="admin-quotation-segment-tabs__thumb" aria-hidden />
      {PRICE_GST_BASIS_OPTIONS.map((option) => {
        const isActive = priceIncludesGst === option.priceIncludesGst;
        const Icon = option.icon;
        return (
          <label
            key={option.caption}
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
              onChange={() => onChange(option.priceIncludesGst)}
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