import type {
  OperationalPrivacySnapshot,
  OperationalTermsSnapshot,
} from "@/features/admin/company-content/types/company-content.types";
import type {
  QuotationDiscountTypeValue,
  QuotationItemTypeValue,
  QuotationPdfStatusValue,
  QuotationStatusValue,
  QuotationSupplyTypeValue,
} from "@/lib/constants/quotations.constants";

export interface PostalAddress {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  stateCode: string | null;
  pincode: string | null;
  country: string | null;
}

export interface QuotationClientSnapshot {
  contactName: string;
  phoneNumber: string;
  email: string | null;
  gstin: string | null;
  billingAddress: PostalAddress;
  shippingAddress: PostalAddress;
}

export interface QuotationLineItem {
  _id?: string;
  itemType: QuotationItemTypeValue;
  categoryId?: string | null;
  subcategoryId?: string | null;
  productId?: string | null;
  variantId?: string | null;
  packagingId?: string | null;
  categoryName?: string | null;
  subcategoryName?: string | null;
  productName: string;
  variantName?: string | null;
  packagingName?: string | null;
  description?: string | null;
  quantity: number;
  unit: string;
  standardPrice: number | null;
  unitPrice: number;
  discountType: QuotationDiscountTypeValue | null;
  discountValue: number;
  discountAmount: number;
  hsnCode: string | null;
  gstApplicable: boolean;
  gstType: "percentage" | "number" | null;
  gstValue: number;
  priceIncludesGst: boolean;
  taxableAmount: number;
  gstAmount: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  lineTotal: number;
}

export interface QuotationPdfMeta {
  currentVersion: number;
  storageKey?: string;
  fileName?: string;
  generatedAt: string | null;
  templateVersion?: string;
  status: QuotationPdfStatusValue;
  sourceUpdatedAt?: string | null;
  contentHash?: string | null;
}

export interface QuotationPdfVersion {
  version: number;
  storageKey: string;
  fileName: string;
  generatedAt: string;
  templateVersion?: string;
  generatedBy?: string;
  reason?: string | null;
  createdAt?: string;
}

export type QuotationDeliveryChannelValue = (typeof import("@/lib/constants/quotations.constants").QUOTATION_DELIVERY_CHANNELS)[number];

export interface QuotationDeliveryRecord {
  channel: QuotationDeliveryChannelValue;
  recipient: string;
  message: string | null;
  subject: string | null;
  status: "pending" | "sent" | "failed";
  pdfVersion: number;
  pdfStorageKey: string;
  pdfUrl: string | null;
  sentAt: string | null;
  errorMessage: string | null;
  createdBy?: string;
  createdAt: string;
}

export interface QuotationTotals {
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  gstTotal: number;
  roundingAdjustment: number;
  grandTotal: number;
}

export interface Quotation extends QuotationTotals {
  _id: string;
  quotationNumber: string;
  enquiryId: string | null;
  clientId: string;
  quotationDate: string;
  expirationDate: string | null;
  includeExpirationDateInPdf: boolean;
  currency: string;
  clientSnapshot: QuotationClientSnapshot;
  placeOfSupplyState: string;
  placeOfSupplyStateCode: string;
  supplyType: QuotationSupplyTypeValue;
  items: QuotationLineItem[];
  termsAndConditions: OperationalTermsSnapshot | null;
  privacyPolicy: OperationalPrivacySnapshot | null;
  customerNotes: string | null;
  internalNotes: string | null;
  status: QuotationStatusValue;
  pdf: QuotationPdfMeta;
  pdfVersions: QuotationPdfVersion[];
  deliveryHistory: QuotationDeliveryRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface QuotationStatistics {
  total: number;
  byStatus: Record<QuotationStatusValue, number>;
}

export type QuotationListSortField =
  | "quotationNumber"
  | "quotationDate"
  | "customerName"
  | "grandTotal"
  | "status"
  | "createdAt"
  | "updatedAt";

export interface ListQuotationsQuery {
  page?: number;
  perPage?: number;
  limit?: number;
  search?: string;
  quotationNumber?: string;
  customerName?: string;
  phoneNumber?: string;
  clientId?: string;
  enquiryId?: string;
  status?: QuotationStatusValue;
  dateFrom?: string;
  dateTo?: string;
  quotationDateFrom?: string;
  quotationDateTo?: string;
  sort?: QuotationListSortField;
  order?: "asc" | "desc";
  sortBy?: QuotationListSortField;
  sortOrder?: "asc" | "desc";
}

export interface QuotationLineInput {
  itemType: QuotationItemTypeValue;
  categoryId?: string;
  subcategoryId?: string;
  productId?: string;
  variantId?: string;
  packagingId?: string;
  productName?: string;
  description?: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  discountType?: QuotationDiscountTypeValue | null;
  discountValue?: number;
  priceIncludesGst?: boolean;
  hsnCode?: string | null;
  gstApplicable?: boolean;
  gstType?: "percentage" | "number" | null;
  gstValue?: number;
}

export interface CreateQuotationPayload {
  clientId: string;
  enquiryId?: string | null;
  currency?: string;
  placeOfSupplyState?: string;
  placeOfSupplyStateCode?: string;
  items: QuotationLineInput[];
  termsAndConditions?: OperationalTermsSnapshot | null;
  privacyPolicy?: OperationalPrivacySnapshot | null;
  customerNotes?: string | null;
  internalNotes?: string | null;
  expirationDate?: string | null;
  includeExpirationDateInPdf?: boolean;
}

export interface UpdateQuotationPayload {
  currency?: string;
  placeOfSupplyState?: string;
  placeOfSupplyStateCode?: string;
  items?: QuotationLineInput[];
  termsAndConditions?: OperationalTermsSnapshot | null;
  privacyPolicy?: OperationalPrivacySnapshot | null;
  customerNotes?: string | null;
  internalNotes?: string | null;
  expirationDate?: string | null;
  includeExpirationDateInPdf?: boolean;
}

export interface CalculateQuotationPayload {
  placeOfSupplyState?: string;
  placeOfSupplyStateCode?: string;
  items?: QuotationLineInput[];
}

export interface CalculateQuotationResult extends QuotationTotals {
  items: QuotationLineItem[];
  supplyType: QuotationSupplyTypeValue;
  placeOfSupplyState: string;
  placeOfSupplyStateCode: string;
}

export interface QuotationPdfUrlResult {
  fileName: string;
  version: number;
  downloadUrl: string;
  stale: boolean;
}

export interface SendQuotationPayload {
  channel?: QuotationDeliveryChannel;
  recipient?: string;
  message?: string;
  subject?: string;
}

export type QuotationDeliveryChannel = "whatsapp" | "email";