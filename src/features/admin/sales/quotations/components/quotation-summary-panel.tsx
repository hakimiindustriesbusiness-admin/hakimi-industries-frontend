"use client";

import type { IconType } from "react-icons";
import {
  HiOutlineArrowsRightLeft,
  HiOutlineBanknotes,
  HiOutlineCalculator,
  HiOutlineReceiptPercent,
  HiOutlineScale,
  HiOutlineTag,
} from "react-icons/hi2";
import { formatInr } from "@/lib/utils/format-inr";
import type {
  CalculateQuotationResult,
  Quotation,
} from "@/features/admin/sales/quotations/types/quotation.types";
import type { QuotationTotalsPreview } from "@/features/admin/sales/quotations/utils/quotation-totals-preview";

type SummarySource = Pick<
  Quotation | CalculateQuotationResult,
  | "subtotal"
  | "discountTotal"
  | "taxableAmount"
  | "cgstTotal"
  | "sgstTotal"
  | "igstTotal"
  | "gstTotal"
  | "roundingAdjustment"
  | "grandTotal"
  | "supplyType"
> &
  Partial<Pick<QuotationTotalsPreview, "hasPricedLines" | "isEstimate">>;

interface QuotationSummaryPanelProps {
  summary?: SummarySource | null;
  isLoading?: boolean;
  hint?: string;
}

type AmountSign = "credit" | "debit" | "signed";

function amountSignChar(amount: number, sign: AmountSign): string {
  if (amount === 0) return "";
  if (sign === "debit" || (sign === "signed" && amount < 0)) return "−";
  return "+";
}

function amountTone(amount: number, sign: AmountSign): "zero" | "credit" | "debit" {
  if (amount === 0) return "zero";
  if (sign === "debit" || (sign === "signed" && amount < 0)) return "debit";
  return "credit";
}

function BillAmount({
  amount,
  sign = "credit",
}: {
  amount: number;
  sign?: AmountSign;
}) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const display = safe === 0 ? formatInr(0) : formatInr(Math.abs(safe));
  const tone = amountTone(safe, sign);

  return (
    <span className={`admin-quotation-bill-totals__amount admin-quotation-bill-totals__amount--${tone}`}>
      <span className="admin-quotation-bill-totals__amount-sign" aria-hidden="true">
        {amountSignChar(safe, sign)}
      </span>
      <span className="admin-quotation-bill-totals__amount-value">{display}</span>
    </span>
  );
}

function BillGrandAmount({ amount }: { amount: number }) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return (
    <span className="admin-quotation-bill-totals__grand-value">
      <span className="admin-quotation-bill-totals__amount-sign" aria-hidden="true" />
      <span className="admin-quotation-bill-totals__amount-value">{formatInr(safe)}</span>
    </span>
  );
}

function BillRow({
  label,
  amount,
  sign = "credit",
  emphasis,
  icon: Icon,
}: {
  label: string;
  amount: number;
  sign?: AmountSign;
  emphasis?: boolean;
  icon: IconType;
}) {
  return (
    <div
      className={`admin-quotation-bill-totals__row${emphasis ? " admin-quotation-bill-totals__row--emphasis" : ""}`}
    >
      <span className="admin-quotation-bill-totals__label">
        <Icon className="admin-quotation-bill-totals__label-icon" aria-hidden />
        {label}
      </span>
      <BillAmount amount={amount} sign={sign} />
    </div>
  );
}

function BillRule() {
  return <hr className="admin-quotation-bill-totals__rule" />;
}

export function QuotationSummaryPanel({
  summary,
  isLoading = false,
  hint,
}: QuotationSummaryPanelProps) {
  if (!summary) return null;

  const isInterState = summary.supplyType === "inter_state";

  return (
    <section className="admin-quotation-summary" aria-busy={isLoading} aria-label="Quotation totals">
      {hint ? <p className="admin-form-hint">{hint}</p> : null}
      {isLoading ? (
        <p className="admin-quotation-summary-loading" role="status">
          Calculating totals…
        </p>
      ) : null}
      <div className="admin-quotation-bill-totals">
        <div className="admin-quotation-bill-totals__sheet">
          <div className="admin-quotation-bill-totals__body">
            <BillRow label="Subtotal" icon={HiOutlineCalculator} amount={summary.subtotal} />
            <BillRow label="Discount" icon={HiOutlineTag} amount={summary.discountTotal} sign="debit" />
            <BillRow
              label="Taxable Value"
              icon={HiOutlineScale}
              amount={summary.taxableAmount}
              emphasis
            />

            <BillRule />

            {!isInterState ? (
              <>
                <BillRow label="CGST" icon={HiOutlineReceiptPercent} amount={summary.cgstTotal} />
                <BillRow label="SGST" icon={HiOutlineReceiptPercent} amount={summary.sgstTotal} />
              </>
            ) : (
              <BillRow label="IGST" icon={HiOutlineReceiptPercent} amount={summary.igstTotal} />
            )}
            <BillRow
              label="GST Total"
              icon={HiOutlineReceiptPercent}
              amount={summary.gstTotal}
              emphasis
            />

            <BillRule />

            <BillRow
              label="Round Off"
              icon={HiOutlineArrowsRightLeft}
              amount={summary.roundingAdjustment}
              sign="signed"
            />
          </div>

          <div className="admin-quotation-bill-totals__grand">
            <span className="admin-quotation-bill-totals__grand-label">
              <HiOutlineBanknotes className="admin-quotation-bill-totals__label-icon" aria-hidden />
              Grand Total
            </span>
            <BillGrandAmount amount={summary.grandTotal} />
          </div>
        </div>
      </div>
    </section>
  );
}