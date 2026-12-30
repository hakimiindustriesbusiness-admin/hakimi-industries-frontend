"use client";

import {
  HiOutlineDocumentText,
  HiOutlineEyeSlash,
} from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

interface QuotationPdfExpiryVisibilityControlProps {
  includeOnPdf: boolean;
  onChange: (includeOnPdf: boolean) => void;
  disabled?: boolean;
}

export function QuotationPdfExpiryVisibilityControl({
  includeOnPdf,
  onChange,
  disabled,
}: QuotationPdfExpiryVisibilityControlProps) {
  return (
    <div
      className="admin-company-content-visibility-segmented"
      role="tablist"
      aria-label="Show expiry date on PDF"
    >
      <span
        className={cn(
          "admin-company-content-visibility-segmented__thumb",
          !includeOnPdf && "admin-company-content-visibility-segmented__thumb--hidden"
        )}
        aria-hidden
      />
      <button
        type="button"
        role="tab"
        aria-selected={includeOnPdf}
        className={cn(
          "admin-company-content-visibility-segmented__btn",
          includeOnPdf && "admin-company-content-visibility-segmented__btn--active"
        )}
        disabled={disabled}
        onClick={() => onChange(true)}
      >
        <span className="admin-company-content-visibility-segmented__inner">
          <HiOutlineDocumentText
            className="admin-company-content-visibility-segmented__icon"
            aria-hidden
          />
          <span className="admin-company-content-visibility-segmented__label">On PDF</span>
        </span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!includeOnPdf}
        className={cn(
          "admin-company-content-visibility-segmented__btn",
          !includeOnPdf && "admin-company-content-visibility-segmented__btn--active"
        )}
        disabled={disabled}
        onClick={() => onChange(false)}
      >
        <span className="admin-company-content-visibility-segmented__inner">
          <HiOutlineEyeSlash
            className="admin-company-content-visibility-segmented__icon"
            aria-hidden
          />
          <span className="admin-company-content-visibility-segmented__label">Not on PDF</span>
        </span>
      </button>
    </div>
  );
}

export function QuotationPdfExpiryVisibilityDisplay({
  includeOnPdf,
}: {
  includeOnPdf: boolean;
}) {
  return (
    <span
      className={cn(
        "admin-quotation-pdf-expiry-visibility",
        includeOnPdf
          ? "admin-quotation-pdf-expiry-visibility--on"
          : "admin-quotation-pdf-expiry-visibility--off"
      )}
      role="status"
    >
      {includeOnPdf ? (
        <HiOutlineDocumentText className="admin-quotation-pdf-expiry-visibility__icon" aria-hidden />
      ) : (
        <HiOutlineEyeSlash className="admin-quotation-pdf-expiry-visibility__icon" aria-hidden />
      )}
      <span className="admin-quotation-pdf-expiry-visibility__text">
        {includeOnPdf ? "Shown on PDF" : "Hidden from PDF"}
      </span>
    </span>
  );
}