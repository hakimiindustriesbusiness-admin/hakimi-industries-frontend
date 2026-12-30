/** Permission module id (navigation child). */
export const ENQUIRIES_MODULE_ID = "enquiries";

export const ENQUIRIES_QUERY_KEY = "enquiries";

export const ENQUIRIES_PER_PAGE_OPTIONS = [10, 25, 50] as const;

/**
 * Admin UI source values. `phone_call` is sent on create/update and in list filters;
 * the API accepts it (and legacy `phone`) and persists `phone` in the database.
 */
export const ENQUIRY_SOURCE_OPTIONS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "website", label: "Website" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "email", label: "Email" },
  { value: "phone_call", label: "Phone Call" },
  { value: "walk_in", label: "Walk-in" },
  { value: "referral", label: "Referral" },
  { value: "trade_exhibition", label: "Trade Exhibition" },
  { value: "other", label: "Other" },
] as const;

export type EnquirySourceValue = (typeof ENQUIRY_SOURCE_OPTIONS)[number]["value"];

/** Canonical stored enquiry source for phone / phone call (API database value). */
export const ENQUIRY_SOURCE_STORED_PHONE = "phone" as const;

const ENQUIRY_SOURCE_UI_VALUE_SET = new Set<string>(
  ENQUIRY_SOURCE_OPTIONS.map((option) => option.value)
);

function normalizeSourceKey(raw: unknown): string {
  return String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_")
    .replace(/\s+/g, "_");
}

/** Map API/list `source` (stored) to admin form/filter value. */
export function normalizeEnquirySourceFromApi(raw: unknown): EnquirySourceValue {
  const key = normalizeSourceKey(raw);
  if (key === ENQUIRY_SOURCE_STORED_PHONE || key === "phone_call") {
    return "phone_call";
  }
  if (ENQUIRY_SOURCE_UI_VALUE_SET.has(key)) {
    return key as EnquirySourceValue;
  }
  return "other";
}

/** Value sent to POST/PUT/list query `source` (API accepts `phone_call`). */
export function normalizeEnquirySourceForApi(source: EnquirySourceValue): EnquirySourceValue {
  return source;
}

export const ENQUIRY_STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "in_progress", label: "In Progress" },
  { value: "quotation_created", label: "Quotation Created" },
  { value: "closed", label: "Closed" },
] as const;

export type EnquiryStatusValue = (typeof ENQUIRY_STATUS_OPTIONS)[number]["value"];

export const ENQUIRY_PURCHASE_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "purchased", label: "Purchased" },
  { value: "not_purchased", label: "Not Purchased" },
] as const;

export type EnquiryPurchaseStatusValue =
  (typeof ENQUIRY_PURCHASE_STATUS_OPTIONS)[number]["value"];

export const ENQUIRY_REQUIREMENT_TYPE_OPTIONS = [
  { value: "catalogue", label: "Catalogue Requirement" },
  { value: "free_text", label: "Free-text Requirement" },
] as const;

export type EnquiryRequirementTypeValue =
  (typeof ENQUIRY_REQUIREMENT_TYPE_OPTIONS)[number]["value"];

export const CLIENT_BUSINESS_CATEGORY_NAME = "client";

export const ENQUIRY_DEFAULT_STATUS: EnquiryStatusValue = "new";
export const ENQUIRY_DEFAULT_PURCHASE_STATUS: EnquiryPurchaseStatusValue = "pending";