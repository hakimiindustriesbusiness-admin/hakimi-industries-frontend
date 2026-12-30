import type { QuotationLineItemFormValues } from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import type { QuotationSupplyTypeValue } from "@/lib/constants/quotations.constants";

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function resolveDiscount(
  gross: number,
  discountType: QuotationLineItemFormValues["discountType"],
  discountValue: number
) {
  if (discountType === "none" || discountValue <= 0) {
    return 0;
  }
  if (discountType === "percentage") {
    if (discountValue > 100) return 0;
    return roundMoney(gross * (discountValue / 100));
  }
  return roundMoney(Math.min(discountValue, gross));
}

export interface QuotationLinePreview {
  grossAmount: number;
  discountAmount: number;
  taxableAmount: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  lineTotal: number;
}

function splitGstAmount(
  gstAmount: number,
  supplyType: QuotationSupplyTypeValue
): Pick<QuotationLinePreview, "cgstAmount" | "sgstAmount" | "igstAmount"> {
  if (gstAmount <= 0) {
    return { cgstAmount: 0, sgstAmount: 0, igstAmount: 0 };
  }
  if (supplyType === "inter_state") {
    return { cgstAmount: 0, sgstAmount: 0, igstAmount: gstAmount };
  }
  const cgstAmount = roundMoney(gstAmount / 2);
  return {
    cgstAmount,
    sgstAmount: roundMoney(gstAmount - cgstAmount),
    igstAmount: 0,
  };
}

function finalizePreview(
  base: Omit<
    QuotationLinePreview,
    "grossAmount" | "cgstAmount" | "sgstAmount" | "igstAmount"
  > & { grossAmount: number },
  supplyType: QuotationSupplyTypeValue
): QuotationLinePreview {
  const split = splitGstAmount(base.gstAmount, supplyType);
  return { ...base, ...split };
}

export function previewQuotationLine(
  row: QuotationLineItemFormValues,
  supplyType: QuotationSupplyTypeValue = "intra_state"
): QuotationLinePreview | null {
  if (row.quantity <= 0 || row.unitPrice <= 0) return null;

  const grossAmount = roundMoney(row.quantity * row.unitPrice);
  const discountAmount = resolveDiscount(grossAmount, row.discountType, row.discountValue ?? 0);

  if (!row.gstApplicable || !(row.gstValue ?? 0)) {
    const taxableAmount = roundMoney(grossAmount - discountAmount);
    return finalizePreview(
      {
        grossAmount,
        discountAmount,
        taxableAmount,
        gstAmount: 0,
        lineTotal: taxableAmount,
      },
      supplyType
    );
  }

  if (row.gstType !== "percentage") {
    const taxableAmount = roundMoney(grossAmount - discountAmount);
    return finalizePreview(
      {
        grossAmount,
        discountAmount,
        taxableAmount,
        gstAmount: 0,
        lineTotal: taxableAmount,
      },
      supplyType
    );
  }

  const rate = row.gstValue ?? 0;
  if (rate < 0 || rate > 100) {
    const taxableAmount = roundMoney(grossAmount - discountAmount);
    return finalizePreview(
      {
        grossAmount,
        discountAmount,
        taxableAmount,
        gstAmount: 0,
        lineTotal: taxableAmount,
      },
      supplyType
    );
  }

  if (row.priceIncludesGst) {
    const discountedInclusive = roundMoney(grossAmount - discountAmount);
    const taxableAmount = roundMoney(discountedInclusive / (1 + rate / 100));
    const gstAmount = roundMoney(discountedInclusive - taxableAmount);
    return finalizePreview(
      {
        grossAmount,
        discountAmount,
        taxableAmount,
        gstAmount,
        lineTotal: discountedInclusive,
      },
      supplyType
    );
  }

  const taxableAmount = roundMoney(grossAmount - discountAmount);
  const gstAmount = roundMoney(taxableAmount * (rate / 100));
  return finalizePreview(
    {
      grossAmount,
      discountAmount,
      taxableAmount,
      gstAmount,
      lineTotal: roundMoney(taxableAmount + gstAmount),
    },
    supplyType
  );
}

export function formatLineDiscountLabel(row: QuotationLineItemFormValues): string | null {
  if (row.discountType === "none" || !(row.discountValue ?? 0)) return null;
  if (row.discountType === "percentage") return `${row.discountValue}%`;
  return `₹${row.discountValue}`;
}