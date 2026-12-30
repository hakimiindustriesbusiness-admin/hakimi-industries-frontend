import {
  normalizeOperationalPrivacySnapshot,
  normalizeOperationalTermsSnapshot,
} from "@/features/admin/company-content/utils/company-content.mapper";
import type {
  CalculateQuotationResult,
  CreateQuotationPayload,
  PostalAddress,
  Quotation,
  QuotationClientSnapshot,
  QuotationLineInput,
  QuotationLineItem,
  QuotationPdfVersion,
  QuotationStatistics,
  UpdateQuotationPayload,
} from "@/features/admin/sales/quotations/types/quotation.types";
import type {
  QuotationDiscountTypeValue,
  QuotationItemTypeValue,
  QuotationPdfStatusValue,
  QuotationStatusValue,
  QuotationSupplyTypeValue,
} from "@/lib/constants/quotations.constants";
import { QUOTATION_STATUS_VALUES } from "@/lib/constants/quotations.constants";

function normalizeAddress(raw: unknown): PostalAddress {
  if (raw == null || typeof raw !== "object") {
    return emptyAddress();
  }
  const record = raw as Record<string, unknown>;
  return {
    addressLine1: stringOrNull(record.addressLine1),
    addressLine2: stringOrNull(record.addressLine2),
    city: stringOrNull(record.city),
    state: stringOrNull(record.state),
    stateCode: stringOrNull(record.stateCode),
    pincode: stringOrNull(record.pincode),
    country: stringOrNull(record.country),
  };
}

function emptyAddress(): PostalAddress {
  return {
    addressLine1: null,
    addressLine2: null,
    city: null,
    state: null,
    stateCode: null,
    pincode: null,
    country: null,
  };
}

function stringOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function normalizeClientSnapshot(raw: unknown): QuotationClientSnapshot {
  if (raw == null || typeof raw !== "object") {
    return {
      contactName: "",
      phoneNumber: "",
      email: null,
      gstin: null,
      billingAddress: emptyAddress(),
      shippingAddress: emptyAddress(),
    };
  }
  const record = raw as Record<string, unknown>;
  return {
    contactName:
      typeof record.contactName === "string"
        ? record.contactName
        : typeof record.name === "string"
          ? record.name
          : "",
    phoneNumber: typeof record.phoneNumber === "string" ? record.phoneNumber : "",
    email: stringOrNull(record.email),
    gstin: stringOrNull(record.gstin),
    billingAddress: normalizeAddress(record.billingAddress),
    shippingAddress: normalizeAddress(record.shippingAddress),
  };
}

function normalizeLineItem(raw: unknown): QuotationLineItem | null {
  if (raw == null || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const itemType = record.itemType === "manual" ? "manual" : "catalog";
  const productName =
    typeof record.productName === "string" ? record.productName.trim() : "";
  if (!productName) return null;

  const discountTypeRaw = record.discountType;
  const discountType: QuotationDiscountTypeValue | null =
    discountTypeRaw === "percentage" || discountTypeRaw === "fixed"
      ? discountTypeRaw
      : null;

  return {
    _id:
      typeof record._id === "string"
        ? record._id
        : record._id != null
          ? String(record._id)
          : undefined,
    itemType: itemType as QuotationItemTypeValue,
    categoryId: record.categoryId != null ? String(record.categoryId) : null,
    subcategoryId:
      record.subcategoryId != null ? String(record.subcategoryId) : null,
    productId: record.productId != null ? String(record.productId) : null,
    variantId: record.variantId != null ? String(record.variantId) : null,
    packagingId: record.packagingId != null ? String(record.packagingId) : null,
    categoryName: stringOrNull(record.categoryName),
    subcategoryName: stringOrNull(record.subcategoryName),
    productName,
    variantName: stringOrNull(record.variantName),
    packagingName: stringOrNull(record.packagingName),
    description: stringOrNull(record.description),
    quantity: numberOrZero(record.quantity),
    unit: typeof record.unit === "string" ? record.unit : "pieces",
    standardPrice: numberOrNull(record.standardPrice),
    unitPrice: numberOrZero(record.unitPrice),
    discountType,
    discountValue: numberOrZero(record.discountValue),
    discountAmount: numberOrZero(record.discountAmount),
    hsnCode: stringOrNull(record.hsnCode),
    gstApplicable: record.gstApplicable === true,
    gstType:
      record.gstType === "percentage" || record.gstType === "number"
        ? record.gstType
        : null,
    gstValue: numberOrZero(record.gstValue),
    priceIncludesGst: record.priceIncludesGst === true,
    taxableAmount: numberOrZero(record.taxableAmount),
    gstAmount: numberOrZero(record.gstAmount),
    cgstRate: numberOrZero(record.cgstRate),
    cgstAmount: numberOrZero(record.cgstAmount),
    sgstRate: numberOrZero(record.sgstRate),
    sgstAmount: numberOrZero(record.sgstAmount),
    igstRate: numberOrZero(record.igstRate),
    igstAmount: numberOrZero(record.igstAmount),
    lineTotal: numberOrZero(record.lineTotal),
  };
}

function normalizeStatus(raw: unknown): QuotationStatusValue {
  if (
    typeof raw === "string" &&
    (QUOTATION_STATUS_VALUES as readonly string[]).includes(raw)
  ) {
    return raw as QuotationStatusValue;
  }
  return "draft";
}

function normalizeSupplyType(raw: unknown): QuotationSupplyTypeValue {
  return raw === "inter_state" ? "inter_state" : "intra_state";
}

function normalizePdfStatus(raw: unknown): QuotationPdfStatusValue {
  if (raw === "generated" || raw === "failed" || raw === "stale" || raw === "pending") {
    return raw;
  }
  return "pending";
}

export function normalizeQuotationPdfVersions(raw: unknown): QuotationPdfVersion[] {
  if (!Array.isArray(raw)) return [];
  const out: QuotationPdfVersion[] = [];
  for (const entry of raw) {
    const row = entry as Record<string, unknown>;
    const version = Number(row.version);
    if (!Number.isFinite(version) || version < 1) continue;
    const fileName = typeof row.fileName === "string" ? row.fileName : "";
    const storageKey = typeof row.storageKey === "string" ? row.storageKey : "";
    const generatedAt =
      row.generatedAt != null ? new Date(String(row.generatedAt)).toISOString() : "";
    if (!fileName || !storageKey || !generatedAt) continue;
    out.push({
      version,
      storageKey,
      fileName,
      generatedAt,
      templateVersion:
        typeof row.templateVersion === "string" ? row.templateVersion : undefined,
      reason: typeof row.reason === "string" ? row.reason : null,
      createdAt: row.createdAt != null ? String(row.createdAt) : undefined,
    });
  }
  return out;
}

export function normalizeQuotation(raw: Quotation): Quotation {
  const record = raw as Quotation & Record<string, unknown>;
  const pdfRaw = (record.pdf ?? undefined) as unknown as Record<string, unknown> | undefined;

  return {
    ...record,
    _id: String(record._id),
    enquiryId:
      record.enquiryId != null && String(record.enquiryId).trim() !== ""
        ? String(record.enquiryId)
        : null,
    clientId: String(record.clientId),
    quotationDate:
      typeof record.quotationDate === "string"
        ? record.quotationDate
        : record.quotationDate != null
          ? new Date(String(record.quotationDate)).toISOString()
          : "",
    expirationDate:
      record.expirationDate == null || record.expirationDate === ""
        ? null
        : typeof record.expirationDate === "string"
          ? record.expirationDate
          : new Date(String(record.expirationDate)).toISOString(),
    includeExpirationDateInPdf: Boolean(record.includeExpirationDateInPdf),
    currency: typeof record.currency === "string" ? record.currency : "INR",
    clientSnapshot: normalizeClientSnapshot(record.clientSnapshot),
    placeOfSupplyState:
      typeof record.placeOfSupplyState === "string" ? record.placeOfSupplyState : "",
    placeOfSupplyStateCode:
      typeof record.placeOfSupplyStateCode === "string"
        ? record.placeOfSupplyStateCode
        : "",
    supplyType: normalizeSupplyType(record.supplyType),
    items: Array.isArray(record.items)
      ? record.items
          .map((item) => normalizeLineItem(item))
          .filter((item): item is QuotationLineItem => item != null)
      : [],
    subtotal: numberOrZero(record.subtotal),
    discountTotal: numberOrZero(record.discountTotal),
    taxableAmount: numberOrZero(record.taxableAmount),
    cgstTotal: numberOrZero(record.cgstTotal),
    sgstTotal: numberOrZero(record.sgstTotal),
    igstTotal: numberOrZero(record.igstTotal),
    gstTotal: numberOrZero(record.gstTotal),
    roundingAdjustment: numberOrZero(record.roundingAdjustment),
    grandTotal: numberOrZero(record.grandTotal),
    termsAndConditions: normalizeOperationalTermsSnapshot(record.termsAndConditions),
    privacyPolicy: normalizeOperationalPrivacySnapshot(record.privacyPolicy),
    customerNotes: stringOrNull(record.customerNotes),
    internalNotes: stringOrNull(record.internalNotes),
    status: normalizeStatus(record.status),
    pdf: {
      currentVersion: numberOrZero(pdfRaw?.currentVersion),
      storageKey:
        typeof pdfRaw?.storageKey === "string" ? pdfRaw.storageKey : undefined,
      fileName: typeof pdfRaw?.fileName === "string" ? pdfRaw.fileName : undefined,
      generatedAt:
        pdfRaw?.generatedAt != null ? String(pdfRaw.generatedAt) : null,
      templateVersion:
        typeof pdfRaw?.templateVersion === "string"
          ? pdfRaw.templateVersion
          : undefined,
      status: normalizePdfStatus(pdfRaw?.status),
      sourceUpdatedAt:
        pdfRaw?.sourceUpdatedAt != null ? String(pdfRaw.sourceUpdatedAt) : null,
      contentHash:
        typeof pdfRaw?.contentHash === "string" ? pdfRaw.contentHash : null,
    },
    pdfVersions: normalizeQuotationPdfVersions(record.pdfVersions),
    deliveryHistory: Array.isArray(record.deliveryHistory)
      ? record.deliveryHistory
      : [],
    createdAt: typeof record.createdAt === "string" ? record.createdAt : "",
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : "",
  };
}

export function normalizeQuotationStatistics(raw: QuotationStatistics): QuotationStatistics {
  const byStatus = { ...raw.byStatus };
  for (const status of QUOTATION_STATUS_VALUES) {
    if (byStatus[status] == null) byStatus[status] = 0;
  }
  return {
    total: typeof raw.total === "number" ? raw.total : 0,
    byStatus,
  };
}

export function normalizeCalculateResult(raw: CalculateQuotationResult): CalculateQuotationResult {
  const items = Array.isArray(raw.items)
    ? raw.items
        .map((item) => normalizeLineItem(item))
        .filter((item): item is QuotationLineItem => item != null)
    : [];
  return {
    items,
    supplyType: normalizeSupplyType(raw.supplyType),
    placeOfSupplyState:
      typeof raw.placeOfSupplyState === "string" ? raw.placeOfSupplyState : "",
    placeOfSupplyStateCode:
      typeof raw.placeOfSupplyStateCode === "string"
        ? raw.placeOfSupplyStateCode
        : "",
    subtotal: numberOrZero(raw.subtotal),
    discountTotal: numberOrZero(raw.discountTotal),
    taxableAmount: numberOrZero(raw.taxableAmount),
    cgstTotal: numberOrZero(raw.cgstTotal),
    sgstTotal: numberOrZero(raw.sgstTotal),
    igstTotal: numberOrZero(raw.igstTotal),
    gstTotal: numberOrZero(raw.gstTotal),
    roundingAdjustment: numberOrZero(raw.roundingAdjustment),
    grandTotal: numberOrZero(raw.grandTotal),
  };
}

function lineToApi(line: QuotationLineInput) {
  const body: Record<string, unknown> = {
    itemType: line.itemType,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
  };
  if (line.categoryId) body.categoryId = line.categoryId;
  if (line.subcategoryId) body.subcategoryId = line.subcategoryId;
  if (line.productId) body.productId = line.productId;
  if (line.variantId) body.variantId = line.variantId;
  if (line.packagingId) body.packagingId = line.packagingId;
  if (line.productName?.trim()) body.productName = line.productName.trim();
  if (line.description != null) body.description = line.description.trim();
  if (line.unit?.trim()) body.unit = line.unit.trim();
  if (line.discountType) {
    body.discountType = line.discountType;
    body.discountValue = line.discountValue ?? 0;
  } else {
    body.discountType = null;
    body.discountValue = 0;
  }
  if (line.priceIncludesGst != null) body.priceIncludesGst = line.priceIncludesGst;
  if (line.hsnCode !== undefined) body.hsnCode = line.hsnCode;
  if (line.gstApplicable != null) body.gstApplicable = line.gstApplicable;
  if (line.gstType !== undefined) body.gstType = line.gstType;
  if (line.gstValue != null) body.gstValue = line.gstValue;
  return body;
}

export function toApiCreateQuotationBody(payload: CreateQuotationPayload) {
  return {
    clientId: payload.clientId,
    enquiryId: payload.enquiryId ?? null,
    currency: payload.currency ?? "INR",
    placeOfSupplyState: payload.placeOfSupplyState,
    placeOfSupplyStateCode: payload.placeOfSupplyStateCode,
    items: payload.items.map(lineToApi),
    termsAndConditions: payload.termsAndConditions ?? null,
    privacyPolicy: payload.privacyPolicy ?? null,
    customerNotes: payload.customerNotes ?? null,
    internalNotes: payload.internalNotes ?? null,
    expirationDate: payload.expirationDate ?? null,
    includeExpirationDateInPdf: payload.includeExpirationDateInPdf ?? false,
  };
}

export function toApiUpdateQuotationBody(payload: UpdateQuotationPayload) {
  const body: Record<string, unknown> = {};
  if (payload.currency !== undefined) body.currency = payload.currency;
  if (payload.placeOfSupplyState !== undefined) {
    body.placeOfSupplyState = payload.placeOfSupplyState;
  }
  if (payload.placeOfSupplyStateCode !== undefined) {
    body.placeOfSupplyStateCode = payload.placeOfSupplyStateCode;
  }
  if (payload.items !== undefined) body.items = payload.items.map(lineToApi);
  if (payload.termsAndConditions !== undefined) {
    body.termsAndConditions = payload.termsAndConditions;
  }
  if (payload.privacyPolicy !== undefined) body.privacyPolicy = payload.privacyPolicy;
  if (payload.customerNotes !== undefined) body.customerNotes = payload.customerNotes;
  if (payload.internalNotes !== undefined) body.internalNotes = payload.internalNotes;
  if (payload.expirationDate !== undefined) body.expirationDate = payload.expirationDate;
  if (payload.includeExpirationDateInPdf !== undefined) {
    body.includeExpirationDateInPdf = payload.includeExpirationDateInPdf;
  }
  return body;
}

export function quotationCustomerName(quotation: Quotation): string {
  return quotation.clientSnapshot.contactName?.trim() || "—";
}

export function quotationCustomerPhone(quotation: Quotation): string {
  return quotation.clientSnapshot.phoneNumber?.trim() || "—";
}