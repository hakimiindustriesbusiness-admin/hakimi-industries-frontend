import { z } from "zod";
import type {
  CompanyContent,
  OperationalPrivacySnapshot,
  OperationalTermsSnapshot,
  TermsTemplateOption,
} from "@/features/admin/company-content/types/company-content.types";
import {
  QUOTATION_CURRENCIES,
  QUOTATION_ITEM_TYPES,
} from "@/lib/constants/quotations.constants";
import { quotationExpirationDateToApi } from "@/features/admin/sales/quotations/utils/quotation-expiration.utils";

const mongoIdRegex = /^[a-f\d]{24}$/i;

const itemTypeValues = QUOTATION_ITEM_TYPES as unknown as [string, ...string[]];

export const quotationLineItemFormSchema = z.object({
  itemType: z.enum(itemTypeValues),
  categoryId: z.string().optional().or(z.literal("")),
  subcategoryId: z.string().optional().or(z.literal("")),
  productId: z.string().optional().or(z.literal("")),
  variantId: z.string().optional().or(z.literal("")),
  packagingId: z.string().optional().or(z.literal("")),
  productName: z.string().trim().max(300).optional().or(z.literal("")),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  quantity: z.number().positive("Quantity must be greater than zero."),
  unit: z.string().trim().max(32).optional().or(z.literal("")),
  unitPrice: z.number().min(0, "Unit price cannot be negative."),
  discountType: z.enum(["none", "percentage", "fixed"]),
  discountValue: z.number().min(0).optional(),
  priceIncludesGst: z.boolean().optional(),
  hsnCode: z.string().trim().max(20).optional().or(z.literal("")),
  gstApplicable: z.boolean().optional(),
  gstType: z.enum(["percentage", "number"]).nullable().optional(),
  gstValue: z.number().min(0).optional(),
});

export const quotationFormSchema = z
  .object({
    clientId: z.string().optional().or(z.literal("")),
    enquiryId: z.string().optional().or(z.literal("")),
    currency: z.enum(QUOTATION_CURRENCIES),
    placeOfSupplyStateCode: z.string().trim().min(1, "Select place of supply."),
    gstin: z.string().trim().max(15).optional().or(z.literal("")),
    termsTemplateId: z.string().optional().or(z.literal("")),
    privacyPolicyId: z.string().optional().or(z.literal("")),
    customerNotes: z.string().trim().max(5000).optional().or(z.literal("")),
    internalNotes: z.string().trim().max(5000).optional().or(z.literal("")),
    expirationDate: z.string().optional().or(z.literal("")),
    includeExpirationDateInPdf: z.boolean(),
    items: z.array(quotationLineItemFormSchema).min(1, "Add at least one line item."),
  })
  .superRefine((values, ctx) => {
    if (values.includeExpirationDateInPdf && !values.expirationDate?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Expiry date is required when showing it on the PDF.",
        path: ["expirationDate"],
      });
    }
    if (!values.clientId?.trim() || !mongoIdRegex.test(values.clientId)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select a client.",
        path: ["clientId"],
      });
    }
    values.items.forEach((row, index) => {
      if (row.itemType === "catalog") {
        if (!row.categoryId?.trim() || !mongoIdRegex.test(row.categoryId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Category is required.",
            path: ["items", index, "categoryId"],
          });
        }
        if (!row.subcategoryId?.trim() || !mongoIdRegex.test(row.subcategoryId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Subcategory is required.",
            path: ["items", index, "subcategoryId"],
          });
        }
        if (!row.productId?.trim() || !mongoIdRegex.test(row.productId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Product is required.",
            path: ["items", index, "productId"],
          });
        }
      } else if (!row.productName?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Product name is required for manual items.",
          path: ["items", index, "productName"],
        });
      }
      if (!row.unit?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Unit is required.",
          path: ["items", index, "unit"],
        });
      }
      if (row.discountType === "percentage" && (row.discountValue ?? 0) > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Discount cannot exceed 100%.",
          path: ["items", index, "discountValue"],
        });
      }
    });
  });

export type QuotationLineItemFormValues = z.infer<typeof quotationLineItemFormSchema>;
export type QuotationFormValues = z.infer<typeof quotationFormSchema>;

/** Strip react-hook-form field-array `id` before `update()` so rows are not duplicated. */
export function quotationLineFieldToValues(
  field: QuotationLineItemFormValues & { id?: string }
): QuotationLineItemFormValues {
  return {
    itemType: field.itemType,
    categoryId: field.categoryId ?? "",
    subcategoryId: field.subcategoryId ?? "",
    productId: field.productId ?? "",
    variantId: field.variantId ?? "",
    packagingId: field.packagingId ?? "",
    productName: field.productName ?? "",
    description: field.description ?? "",
    quantity: field.quantity,
    unit: field.unit ?? "",
    unitPrice: field.unitPrice ?? 0,
    discountType: field.discountType ?? "none",
    discountValue: field.discountValue ?? 0,
    priceIncludesGst: field.priceIncludesGst ?? false,
    hsnCode: field.hsnCode ?? "",
    gstApplicable: field.gstApplicable ?? true,
    gstType: field.gstType ?? "percentage",
    gstValue: field.gstValue ?? 0,
  };
}

export type QuotationProductDraft = Pick<
  QuotationLineItemFormValues,
  | "categoryId"
  | "subcategoryId"
  | "productId"
  | "variantId"
  | "packagingId"
  | "productName"
  | "quantity"
  | "unit"
>;

export const EMPTY_QUOTATION_PRODUCT_DRAFT: QuotationProductDraft = {
  categoryId: "",
  subcategoryId: "",
  productId: "",
  variantId: "",
  packagingId: "",
  productName: "",
  quantity: 1,
  unit: "pieces",
};

export function validateQuotationCatalogDraft(
  row: QuotationProductDraft
): Partial<Record<keyof QuotationProductDraft, string>> {
  const errors: Partial<Record<keyof QuotationProductDraft, string>> = {};
  if (!row.categoryId?.trim() || !mongoIdRegex.test(row.categoryId)) {
    errors.categoryId = "Select a category.";
  }
  if (!row.subcategoryId?.trim() || !mongoIdRegex.test(row.subcategoryId)) {
    errors.subcategoryId = "Select a subcategory.";
  }
  if (!row.productId?.trim() || !mongoIdRegex.test(row.productId)) {
    errors.productId = "Select a product.";
  }
  if (!row.quantity || row.quantity <= 0) {
    errors.quantity = "Enter quantity.";
  }
  if (!row.unit?.trim()) {
    errors.unit = "Enter unit.";
  }
  return errors;
}

export type QuotationLinePricingValues = Pick<
  QuotationLineItemFormValues,
  | "unitPrice"
  | "priceIncludesGst"
  | "discountType"
  | "discountValue"
  | "hsnCode"
  | "gstApplicable"
  | "gstValue"
>;

export function quotationProductDraftToLineItem(
  draft: QuotationProductDraft,
  pricing?: Partial<QuotationLinePricingValues>
): QuotationLineItemFormValues {
  const gstApplicable = pricing?.gstApplicable ?? EMPTY_QUOTATION_LINE_ITEM.gstApplicable;
  return {
    ...EMPTY_QUOTATION_LINE_ITEM,
    itemType: "catalog",
    categoryId: draft.categoryId,
    subcategoryId: draft.subcategoryId,
    productId: draft.productId,
    variantId: draft.variantId ?? "",
    packagingId: draft.packagingId ?? "",
    productName: draft.productName?.trim() ?? "",
    quantity: draft.quantity,
    unit: draft.unit?.trim() || "pieces",
    unitPrice: pricing?.unitPrice ?? 0,
    priceIncludesGst: pricing?.priceIncludesGst ?? false,
    discountType: pricing?.discountType ?? "none",
    discountValue: pricing?.discountValue ?? 0,
    hsnCode: pricing?.hsnCode ?? "",
    gstApplicable,
    gstType: "percentage",
    gstValue: gstApplicable ? (pricing?.gstValue ?? EMPTY_QUOTATION_LINE_ITEM.gstValue) : 0,
  };
}

export const EMPTY_QUOTATION_LINE_ITEM: QuotationLineItemFormValues = {
  itemType: "catalog",
  categoryId: "",
  subcategoryId: "",
  productId: "",
  variantId: "",
  packagingId: "",
  productName: "",
  description: "",
  quantity: 1,
  unit: "pieces",
  unitPrice: 0,
  discountType: "none",
  discountValue: 0,
  priceIncludesGst: false,
  hsnCode: "",
  gstApplicable: true,
  gstType: "percentage",
  gstValue: 18,
};

export function createQuotationFormDefaults(
  values?: Partial<QuotationFormValues>
): QuotationFormValues {
  return {
    clientId: values?.clientId ?? "",
    enquiryId: values?.enquiryId ?? "",
    currency: values?.currency === "USD" ? "USD" : "INR",
    placeOfSupplyStateCode: values?.placeOfSupplyStateCode ?? "",
    gstin: values?.gstin ?? "",
    termsTemplateId: values?.termsTemplateId ?? "",
    privacyPolicyId: values?.privacyPolicyId ?? "",
    customerNotes: values?.customerNotes ?? "",
    internalNotes: values?.internalNotes ?? "",
    expirationDate: values?.expirationDate ?? "",
    includeExpirationDateInPdf: values?.includeExpirationDateInPdf ?? false,
    items: values?.items?.length ? values.items : [],
  };
}

export function mapLineFormToPayload(
  row: QuotationLineItemFormValues
): import("@/features/admin/sales/quotations/types/quotation.types").QuotationLineInput {
  const discountType =
    row.discountType === "none" ? null : (row.discountType as "percentage" | "fixed");
  return {
    itemType: row.itemType as "catalog" | "manual",
    categoryId: row.categoryId || undefined,
    subcategoryId: row.subcategoryId || undefined,
    productId: row.productId || undefined,
    variantId: row.variantId || undefined,
    packagingId: row.packagingId || undefined,
    productName: row.productName?.trim() || undefined,
    description: row.description?.trim() || undefined,
    quantity: row.quantity,
    unit: row.unit?.trim() || "pieces",
    unitPrice: row.unitPrice,
    discountType,
    discountValue: discountType ? (row.discountValue ?? 0) : 0,
    priceIncludesGst: row.priceIncludesGst ?? false,
    hsnCode: row.hsnCode?.trim() || null,
    gstApplicable: row.gstApplicable ?? true,
    gstType: row.gstType ?? "percentage",
    gstValue: row.gstValue ?? 0,
  };
}

export function buildPrivacySnapshotFromContent(
  contentId: string | undefined,
  policies: CompanyContent[]
): OperationalPrivacySnapshot | null {
  const id = contentId?.trim();
  if (!id || !mongoIdRegex.test(id)) return null;
  const selected = policies.find((row) => row._id === id);
  if (!selected) return null;
  const visiblePolicies = selected.policies
    .filter((row) => row.isVisible)
    .map((row) => ({
      line: row.text.trim(),
    }));
  const description = selected.description?.trim() || null;
  if (!visiblePolicies.length && !description) return null;
  return {
    templateId: selected._id,
    templateName: selected.title,
    description,
    policies: visiblePolicies,
  };
}

export function buildTermsSnapshotFromTemplate(
  templateId: string | undefined,
  templates: TermsTemplateOption[]
): OperationalTermsSnapshot | null {
  const id = templateId?.trim();
  if (!id || !mongoIdRegex.test(id)) return null;
  const selected = templates.find((row) => row._id === id);
  if (!selected?.terms.length) return null;
  return {
    templateId: selected._id,
    templateName: selected.title,
    terms: selected.terms.map((row) => ({
      line: row.text.trim(),
    })),
  };
}

export function mapFormToCreatePayload(
  values: QuotationFormValues,
  placeOfSupplyState: string,
  termsTemplates: TermsTemplateOption[] = [],
  privacyPolicies: CompanyContent[] = []
) {
  return {
    clientId: values.clientId!,
    enquiryId: values.enquiryId?.trim() || null,
    currency: values.currency?.trim() || "INR",
    placeOfSupplyState,
    placeOfSupplyStateCode: values.placeOfSupplyStateCode,
    items: values.items.map(mapLineFormToPayload),
    termsAndConditions: buildTermsSnapshotFromTemplate(values.termsTemplateId, termsTemplates),
    privacyPolicy: buildPrivacySnapshotFromContent(values.privacyPolicyId, privacyPolicies),
    customerNotes: values.customerNotes?.trim() || null,
    internalNotes: values.internalNotes?.trim() || null,
    expirationDate: quotationExpirationDateToApi(values.expirationDate),
    includeExpirationDateInPdf: values.includeExpirationDateInPdf,
  };
}

export function mapFormToUpdatePayload(
  values: QuotationFormValues,
  placeOfSupplyState: string,
  termsTemplates: TermsTemplateOption[] = [],
  privacyPolicies: CompanyContent[] = []
) {
  return {
    currency: values.currency?.trim() || "INR",
    placeOfSupplyState,
    placeOfSupplyStateCode: values.placeOfSupplyStateCode,
    items: values.items.map(mapLineFormToPayload),
    termsAndConditions: buildTermsSnapshotFromTemplate(values.termsTemplateId, termsTemplates),
    privacyPolicy: buildPrivacySnapshotFromContent(values.privacyPolicyId, privacyPolicies),
    customerNotes: values.customerNotes?.trim() || null,
    internalNotes: values.internalNotes?.trim() || null,
    expirationDate: quotationExpirationDateToApi(values.expirationDate),
    includeExpirationDateInPdf: values.includeExpirationDateInPdf,
  };
}