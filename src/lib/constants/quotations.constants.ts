export const QUOTATIONS_MODULE_ID = "quotations";
export const QUOTATIONS_QUERY_KEY = "quotations";

export const QUOTATION_STATUS_VALUES = [
  "draft",
  "sent",
  "accepted",
  "rejected",
  "expired",
  "cancelled",
] as const;

export type QuotationStatusValue = (typeof QUOTATION_STATUS_VALUES)[number];

export const QUOTATION_SUPPLY_TYPES = ["intra_state", "inter_state"] as const;
export type QuotationSupplyTypeValue = (typeof QUOTATION_SUPPLY_TYPES)[number];

export const QUOTATION_CURRENCIES = ["INR", "USD"] as const;
export type QuotationCurrencyValue = (typeof QUOTATION_CURRENCIES)[number];

export const QUOTATION_CURRENCY_OPTIONS: ReadonlyArray<{
  value: QuotationCurrencyValue;
  label: string;
}> = [
  { value: "INR", label: "₹ INR" },
  { value: "USD", label: "$ USD" },
];

export function quotationCurrencyLabel(currency: string | undefined): string {
  const code = currency === "USD" ? "USD" : "INR";
  return QUOTATION_CURRENCY_OPTIONS.find((option) => option.value === code)?.label ?? code;
}

export const QUOTATION_ITEM_TYPES = ["catalog", "manual"] as const;
export type QuotationItemTypeValue = (typeof QUOTATION_ITEM_TYPES)[number];

export const QUOTATION_DISCOUNT_TYPES = ["percentage", "fixed"] as const;
export type QuotationDiscountTypeValue = (typeof QUOTATION_DISCOUNT_TYPES)[number];

export const QUOTATION_PDF_STATUS_VALUES = ["pending", "generated", "failed", "stale"] as const;
export type QuotationPdfStatusValue = (typeof QUOTATION_PDF_STATUS_VALUES)[number];

export const QUOTATION_DELIVERY_CHANNELS = ["whatsapp", "email"] as const;

export const QUOTATION_STATUS_OPTIONS: ReadonlyArray<{
  value: QuotationStatusValue;
  label: string;
}> = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
  { value: "cancelled", label: "Cancelled" },
];

export const QUOTATION_DISCOUNT_TYPE_OPTIONS = [
  { value: "none", label: "None" },
  { value: "percentage", label: "Percentage" },
  { value: "fixed", label: "Fixed amount" },
] as const;

export const QUOTATIONS_PER_PAGE_OPTIONS = [10, 20, 50] as const;

export function quotationStatusLabel(status: QuotationStatusValue): string {
  return QUOTATION_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
}

export function quotationSupplyTypeLabel(type: QuotationSupplyTypeValue): string {
  if (type === "intra_state") return "Intra-State";
  if (type === "inter_state") return "Inter-State";
  return type;
}

export function quotationPdfIsStale(
  pdfStatus: QuotationPdfStatusValue | undefined
): boolean {
  return pdfStatus === "stale";
}

export function quotationPdfIsReady(
  pdfStatus: QuotationPdfStatusValue | undefined
): boolean {
  return pdfStatus === "generated";
}

export function quotationPdfStatusLabel(
  pdfStatus: QuotationPdfStatusValue | undefined,
  currentVersion?: number
): string {
  switch (pdfStatus) {
    case "generated":
      return currentVersion != null && currentVersion > 0
        ? `Generated · v${currentVersion}`
        : "Generated";
    case "stale":
      return "Stale — regenerate";
    case "pending":
      return "Pending";
    case "failed":
      return "Failed";
    default:
      return "Not generated";
  }
}