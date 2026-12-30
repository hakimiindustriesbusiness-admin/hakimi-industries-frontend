import type { EnquiryProductRequirement } from "@/features/admin/sales/enquiries/types/enquiry.types";
import { requirementRefLabel } from "@/features/admin/sales/enquiries/utils/enquiry.mapper";
import {
  EMPTY_QUOTATION_LINE_ITEM,
  type QuotationLineItemFormValues,
} from "@/features/admin/sales/quotations/schemas/quotation-form.schema";

export type QuotationLineRowLabels = {
  category?: string;
  subcategory?: string;
  product?: string;
  variant?: string;
  packaging?: string;
};

type LineLabelKeyInput = Pick<
  QuotationLineItemFormValues,
  | "itemType"
  | "categoryId"
  | "subcategoryId"
  | "productId"
  | "variantId"
  | "packagingId"
  | "productName"
>;

/** Stable key so display labels survive react-hook-form field `id` changes after `update()`. */
export function quotationLineLabelKey(row: LineLabelKeyInput): string {
  if (row.itemType === "manual") {
    return `manual:${row.productName?.trim() ?? ""}`;
  }
  return [
    row.categoryId ?? "",
    row.subcategoryId ?? "",
    row.productId ?? "",
    row.variantId ?? "",
    row.packagingId ?? "",
  ].join(":");
}

export function resolveQuotationLineLabels(
  row: LineLabelKeyInput,
  store: Record<string, QuotationLineRowLabels>,
  fieldId?: string
): QuotationLineRowLabels {
  const key = quotationLineLabelKey(row);
  return store[key] ?? (fieldId ? store[fieldId] : undefined) ?? {};
}

export function labelsFromEnquiryRequirement(
  req: EnquiryProductRequirement
): QuotationLineRowLabels {
  const isFreeText = req.requirementType === "free_text";
  if (isFreeText) {
    return {
      category: "Free text",
      subcategory: "—",
      product: req.requirementDescription?.trim() || "—",
      variant: "—",
      packaging: "—",
    };
  }
  return {
    category: requirementRefLabel(req.category),
    subcategory: requirementRefLabel(req.subcategory),
    product: requirementRefLabel(req.product),
    variant: requirementRefLabel(req.variant),
    packaging: requirementRefLabel(req.packaging),
  };
}

export function labelsFromSavedQuotationLine(item: {
  categoryName?: string | null;
  subcategoryName?: string | null;
  productName: string;
  variantName?: string | null;
  packagingName?: string | null;
  itemType: string;
}): QuotationLineRowLabels {
  if (item.itemType === "manual") {
    return {
      category: "Manual",
      subcategory: "—",
      product: item.productName?.trim() || "—",
      variant: "—",
      packaging: "—",
    };
  }
  return {
    category: item.categoryName?.trim() || undefined,
    subcategory: item.subcategoryName?.trim() || undefined,
    product: item.productName?.trim() || undefined,
    variant: item.variantName?.trim() || undefined,
    packaging: item.packagingName?.trim() || undefined,
  };
}

export function mapEnquiryRequirementToQuotationLine(
  req: EnquiryProductRequirement
): QuotationLineItemFormValues {
  if (req.requirementType === "free_text") {
    return {
      ...EMPTY_QUOTATION_LINE_ITEM,
      itemType: "manual",
      productName: req.requirementDescription?.trim() || "",
      quantity: req.requestedQuantity && req.requestedQuantity > 0 ? req.requestedQuantity : 1,
      unit: req.unit?.trim() || "pieces",
    };
  }
  return {
    ...EMPTY_QUOTATION_LINE_ITEM,
    itemType: "catalog",
    categoryId: req.categoryId ?? "",
    subcategoryId: req.subcategoryId ?? "",
    productId: req.productId ?? "",
    variantId: req.variantId ?? "",
    packagingId: req.packagingId ?? "",
    productName: requirementRefLabel(req.product, ""),
    quantity: req.requestedQuantity && req.requestedQuantity > 0 ? req.requestedQuantity : 1,
    unit: req.unit?.trim() || "pieces",
  };
}