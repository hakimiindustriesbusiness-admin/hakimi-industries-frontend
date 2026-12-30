import type {
  EnquiryPurchaseStatusValue,
  EnquiryRequirementTypeValue,
  EnquirySourceValue,
  EnquiryStatusValue,
} from "@/lib/constants/enquiries.constants";

export interface EnquiryRefSnapshot {
  _id?: string;
  name?: string;
  code?: string;
  label?: string;
}

export interface EnquiryAttachment {
  _id?: string;
  key: string;
  url: string;
  fileName?: string;
  originalName?: string;
}

export interface EnquiryProductRequirement {
  _id?: string;
  requirementType: EnquiryRequirementTypeValue;
  categoryId?: string;
  subcategoryId?: string;
  productId?: string;
  variantId?: string;
  packagingId?: string;
  requestedQuantity?: number;
  unit?: string;
  requirementDescription?: string;
  category?: EnquiryRefSnapshot | null;
  subcategory?: EnquiryRefSnapshot | null;
  product?: EnquiryRefSnapshot | null;
  variant?: EnquiryRefSnapshot | null;
  packaging?: EnquiryRefSnapshot | null;
}

export interface EnquiryClientSnapshot {
  _id?: string;
  name?: string;
  phoneNumber?: string;
  email?: string;
  contactCode?: string;
}

export interface EnquiryNote {
  _id: string;
  body: string;
  createdAt: string;
  createdBy?: { name?: string; email?: string } | string | null;
}

export interface Enquiry {
  _id: string;
  enquiryNumber: string;
  enquiryDateTime: string;
  source: EnquirySourceValue;
  enquiryStatus: EnquiryStatusValue;
  purchaseStatus: EnquiryPurchaseStatusValue;
  clientId: string;
  client?: EnquiryClientSnapshot | null;
  clientName?: string;
  phoneNumber?: string;
  email?: string;
  originalMessage?: string;
  internalNotes?: string;
  attachments?: EnquiryAttachment[];
  productRequirements: EnquiryProductRequirement[];
  createdAt: string;
  updatedAt: string;
  createdBy?: { name?: string; email?: string } | string | null;
  updatedBy?: { name?: string; email?: string } | string | null;
}

export interface EnquiryStatistics {
  totalEnquiries: number;
  new: number;
  inProgress: number;
  closed: number;
  pendingPurchase: number;
  purchased: number;
  notPurchased: number;
  purchaseConversionRate: number;
}

export interface ListEnquiriesQuery {
  page?: number;
  perPage?: number;
  search?: string;
  source?: EnquirySourceValue;
  enquiryStatus?: EnquiryStatusValue;
  purchaseStatus?: EnquiryPurchaseStatusValue;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
  order?: "asc" | "desc";
}

export interface CreateEnquiryPayload {
  clientId: string;
  enquiryDateTime: string;
  source: EnquirySourceValue;
  enquiryStatus?: EnquiryStatusValue;
  productRequirements: EnquiryProductRequirementPayload[];
  originalMessage?: string;
  internalNotes?: string;
  attachments?: EnquiryAttachmentPayload[];
}

export interface UpdateEnquiryPayload {
  clientId: string;
  enquiryDateTime: string;
  source: EnquirySourceValue;
  enquiryStatus: EnquiryStatusValue;
  productRequirements: EnquiryProductRequirementPayload[];
  originalMessage?: string;
}

export interface EnquiryProductRequirementPayload {
  requirementType: EnquiryRequirementTypeValue;
  categoryId?: string;
  subcategoryId?: string;
  productId?: string;
  variantId?: string;
  packagingId?: string;
  requestedQuantity?: number;
  unit?: string;
  requirementDescription?: string;
}

export interface EnquiryAttachmentPayload {
  key: string;
  url: string;
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
}