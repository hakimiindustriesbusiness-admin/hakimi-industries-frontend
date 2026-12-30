import type { QuotationLineItemFormValues } from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import { previewQuotationLine } from "@/features/admin/sales/quotations/utils/quotation-line-preview";
import type { QuotationTotals } from "@/features/admin/sales/quotations/types/quotation.types";
import type { QuotationSupplyTypeValue } from "@/lib/constants/quotations.constants";

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export type QuotationTotalsPreview = QuotationTotals & {
  supplyType: QuotationSupplyTypeValue;
  /** At least one line has quantity and unit price for preview. */
  hasPricedLines: boolean;
  /** Client-side estimate before server calculate. */
  isEstimate: boolean;
};

export function emptyQuotationTotalsPreview(
  supplyType: QuotationSupplyTypeValue = "intra_state"
): QuotationTotalsPreview {
  return {
    subtotal: 0,
    discountTotal: 0,
    taxableAmount: 0,
    cgstTotal: 0,
    sgstTotal: 0,
    igstTotal: 0,
    gstTotal: 0,
    roundingAdjustment: 0,
    grandTotal: 0,
    supplyType,
    hasPricedLines: false,
    isEstimate: true,
  };
}

export function previewQuotationTotals(
  items: QuotationLineItemFormValues[],
  supplyType: QuotationSupplyTypeValue
): QuotationTotalsPreview {
  let subtotal = 0;
  let discountTotal = 0;
  let taxableAmount = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;
  let gstTotal = 0;
  let grandTotal = 0;
  let hasPricedLines = false;

  for (const row of items) {
    const line = previewQuotationLine(row, supplyType);
    if (!line) continue;
    hasPricedLines = true;
    subtotal += line.grossAmount;
    discountTotal += line.discountAmount;
    taxableAmount += line.taxableAmount;
    cgstTotal += line.cgstAmount;
    sgstTotal += line.sgstAmount;
    igstTotal += line.igstAmount;
    gstTotal += line.gstAmount;
    grandTotal += line.lineTotal;
  }

  return {
    subtotal: roundMoney(subtotal),
    discountTotal: roundMoney(discountTotal),
    taxableAmount: roundMoney(taxableAmount),
    cgstTotal: roundMoney(cgstTotal),
    sgstTotal: roundMoney(sgstTotal),
    igstTotal: roundMoney(igstTotal),
    gstTotal: roundMoney(gstTotal),
    roundingAdjustment: 0,
    grandTotal: roundMoney(grandTotal),
    supplyType,
    hasPricedLines,
    isEstimate: true,
  };
}