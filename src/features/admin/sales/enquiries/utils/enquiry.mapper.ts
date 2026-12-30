import type {
  CreateEnquiryPayload,
  Enquiry,
  EnquiryAttachment,
  EnquiryNote,
  EnquiryProductRequirement,
  EnquiryProductRequirementPayload,
  EnquiryStatistics,
  UpdateEnquiryPayload,
} from "@/features/admin/sales/enquiries/types/enquiry.types";
import {
  normalizeEnquirySourceForApi,
  normalizeEnquirySourceFromApi,
  type EnquiryPurchaseStatusValue,
  type EnquiryRequirementTypeValue,
  type EnquirySourceValue,
  type EnquiryStatusValue,
} from "@/lib/constants/enquiries.constants";

function readId(record: Record<string, unknown>): string {
  if (typeof record._id === "string") return record._id;
  if (typeof record.id === "string") return record.id;
  return "";
}

function readRef(raw: unknown): EnquiryProductRequirement["category"] {
  if (raw == null || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const name =
    typeof r.name === "string"
      ? r.name
      : typeof r.label === "string"
        ? r.label
        : undefined;
  const code =
    typeof r.categoryCode === "string"
      ? r.categoryCode
      : typeof r.productCode === "string"
        ? r.productCode
        : typeof r.code === "string"
          ? r.code
          : undefined;
  const id = readId(r);
  if (!id && !name) return undefined;
  return { _id: id, name, code, label: name };
}

function normalizeRequirementType(raw: unknown): EnquiryRequirementTypeValue {
  const v = String(raw ?? "").toLowerCase();
  if (v === "free_text" || v === "freetext" || v === "free-text") return "free_text";
  if (v === "catalog" || v === "catalogue") return "catalogue";
  return "catalogue";
}

function normalizeSource(raw: unknown): EnquirySourceValue {
  return normalizeEnquirySourceFromApi(raw);
}

function normalizeEnquiryStatus(raw: unknown): EnquiryStatusValue {
  const v = String(raw ?? "new").toLowerCase();
  if (v === "in_progress" || v === "in progress") return "in_progress";
  if (v === "quotation_created" || v === "quotation created") return "quotation_created";
  if (v === "closed") return "closed";
  return "new";
}

function normalizePurchaseStatus(raw: unknown): EnquiryPurchaseStatusValue {
  const v = String(raw ?? "pending").toLowerCase();
  if (v === "purchased") return "purchased";
  if (v === "not_purchased" || v === "not purchased") return "not_purchased";
  return "pending";
}

function snapshotFromName(name: unknown): EnquiryProductRequirement["category"] {
  if (typeof name !== "string" || !name.trim()) return undefined;
  return { name: name.trim() };
}

function normalizeRequirement(raw: unknown): EnquiryProductRequirement {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    _id: readId(r) || undefined,
    requirementType: normalizeRequirementType(r.requirementType ?? r.type),
    categoryId:
      typeof r.categoryId === "string"
        ? r.categoryId
        : readRef(r.category)?._id,
    subcategoryId:
      typeof r.subcategoryId === "string"
        ? r.subcategoryId
        : readRef(r.subcategory)?._id,
    productId:
      typeof r.productId === "string" ? r.productId : readRef(r.product)?._id,
    variantId:
      typeof r.variantId === "string" ? r.variantId : readRef(r.variant)?._id,
    packagingId:
      typeof r.packagingId === "string" ? r.packagingId : readRef(r.packaging)?._id,
    requestedQuantity:
      typeof r.requestedQuantity === "number"
        ? r.requestedQuantity
        : typeof r.quantity === "number"
          ? r.quantity
          : undefined,
    unit: typeof r.unit === "string" ? r.unit : undefined,
    requirementDescription:
      typeof r.requirementDescription === "string"
        ? r.requirementDescription
        : typeof r.description === "string"
          ? r.description
          : undefined,
    category: readRef(r.category) ?? snapshotFromName(r.categoryName),
    subcategory: readRef(r.subcategory) ?? snapshotFromName(r.subcategoryName),
    product: readRef(r.product) ?? snapshotFromName(r.productName),
    variant: readRef(r.variant) ?? snapshotFromName(r.variantName),
    packaging: readRef(r.packaging) ?? snapshotFromName(r.packagingName),
  };
}

function normalizeAttachment(raw: unknown): EnquiryAttachment | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const key =
    typeof r.key === "string"
      ? r.key
      : typeof r.fileKey === "string"
        ? r.fileKey
        : "";
  const url =
    typeof r.url === "string"
      ? r.url
      : typeof r.fileUrl === "string"
        ? r.fileUrl
        : "";
  if (!key && !url) return null;
  return {
    _id: readId(r) || undefined,
    key,
    url,
    fileName:
      typeof r.fileName === "string"
        ? r.fileName
        : typeof r.originalName === "string"
          ? r.originalName
          : undefined,
    originalName: typeof r.originalName === "string" ? r.originalName : undefined,
  };
}

export function normalizeEnquiry(raw: unknown): Enquiry {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const clientRaw = r.client;
  const client =
    clientRaw && typeof clientRaw === "object"
      ? (clientRaw as Record<string, unknown>)
      : null;

  const requirementsRaw = r.productRequirements ?? r.requirements ?? r.products;
  const requirements = Array.isArray(requirementsRaw)
    ? requirementsRaw.map(normalizeRequirement)
    : [];

  const attachmentsRaw = r.attachments;
  const attachments = Array.isArray(attachmentsRaw)
    ? attachmentsRaw
        .map(normalizeAttachment)
        .filter((item): item is EnquiryAttachment => item != null)
    : [];

  return {
    _id: readId(r),
    enquiryNumber:
      typeof r.enquiryNumber === "string"
        ? r.enquiryNumber
        : typeof r.number === "string"
          ? r.number
          : "",
    enquiryDateTime:
      typeof r.enquiryDateTime === "string"
        ? r.enquiryDateTime
        : typeof r.enquiryDate === "string"
          ? r.enquiryDate
          : typeof r.createdAt === "string"
            ? r.createdAt
            : "",
    source: normalizeSource(r.source ?? r.enquirySource),
    enquiryStatus: normalizeEnquiryStatus(r.enquiryStatus ?? r.status),
    purchaseStatus: normalizePurchaseStatus(r.purchaseStatus),
    clientId:
      typeof r.clientId === "string"
        ? r.clientId
        : client
          ? readId(client)
          : "",
    client: client
      ? {
          _id: readId(client),
          name: typeof client.name === "string" ? client.name : undefined,
          phoneNumber:
            typeof client.phoneNumber === "string" ? client.phoneNumber : undefined,
          email: typeof client.email === "string" ? client.email : undefined,
          contactCode:
            typeof client.contactCode === "string" ? client.contactCode : undefined,
        }
      : undefined,
    clientName:
      typeof r.clientName === "string"
        ? r.clientName
        : client && typeof client.name === "string"
          ? client.name
          : undefined,
    phoneNumber:
      typeof r.phoneNumber === "string"
        ? r.phoneNumber
        : client && typeof client.phoneNumber === "string"
          ? client.phoneNumber
          : undefined,
    email:
      typeof r.email === "string"
        ? r.email
        : client && typeof client.email === "string"
          ? client.email
          : undefined,
    originalMessage:
      typeof r.originalMessage === "string" ? r.originalMessage : undefined,
    internalNotes: typeof r.internalNotes === "string" ? r.internalNotes : undefined,
    attachments,
    productRequirements: requirements,
    createdAt: typeof r.createdAt === "string" ? r.createdAt : "",
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : "",
    createdBy: r.createdBy as Enquiry["createdBy"],
    updatedBy: r.updatedBy as Enquiry["updatedBy"],
  };
}

export function normalizeEnquiryNote(raw: unknown): EnquiryNote {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    _id: readId(r),
    body:
      typeof r.body === "string"
        ? r.body
        : typeof r.note === "string"
          ? r.note
          : "",
    createdAt: typeof r.createdAt === "string" ? r.createdAt : "",
    createdBy: r.createdBy as EnquiryNote["createdBy"],
  };
}

export function normalizeEnquiryStatistics(raw: unknown): EnquiryStatistics {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const num = (key: string) => {
    const v = r[key];
    return typeof v === "number" && Number.isFinite(v) ? v : 0;
  };
  const rate =
    typeof r.purchaseConversionRate === "number"
      ? r.purchaseConversionRate
      : typeof r.conversionRate === "number"
        ? r.conversionRate
        : 0;
  return {
    totalEnquiries: num("totalEnquiries") || num("total"),
    new: num("new"),
    inProgress: num("inProgress") || num("in_progress"),
    closed: num("closed"),
    pendingPurchase: num("pendingPurchase") || num("pending_purchase"),
    purchased: num("purchased"),
    notPurchased: num("notPurchased") || num("not_purchased"),
    purchaseConversionRate: rate,
  };
}

export function requirementRefLabel(
  ref?: { name?: string; code?: string; label?: string } | null,
  fallback = "—"
): string {
  if (!ref) return fallback;
  return ref.name?.trim() || ref.label?.trim() || ref.code?.trim() || fallback;
}

function toApiRequirementType(
  type: EnquiryProductRequirementPayload["requirementType"]
): "catalog" | "free_text" {
  return type === "catalogue" ? "catalog" : "free_text";
}

function toApiRequirement(row: EnquiryProductRequirementPayload) {
  return {
    requirementType: toApiRequirementType(row.requirementType),
    categoryId: row.categoryId || undefined,
    subcategoryId: row.subcategoryId || undefined,
    productId: row.productId || undefined,
    variantId: row.variantId || undefined,
    packagingId: row.packagingId || undefined,
    requestedQuantity: row.requestedQuantity,
    requirementDescription: row.requirementDescription?.trim() || undefined,
  };
}

const IMAGE_ATTACHMENT_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function inferMimeTypeFromName(fileName: string): string | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return null;
}

function toApiAttachment(
  file: NonNullable<CreateEnquiryPayload["attachments"]>[number]
):
  | {
      fileKey: string;
      fileName: string;
      mimeType: string;
      fileSize: number;
      fileUrl?: string;
    }
  | null {
  const fileKey = file.key?.trim();
  if (!fileKey) return null;

  const fileName =
    file.fileName?.trim() || fileKey.split("/").pop()?.trim() || "attachment";
  const mimeType =
    file.mimeType?.trim().toLowerCase() || inferMimeTypeFromName(fileName) || "";
  if (!IMAGE_ATTACHMENT_MIME.has(mimeType)) {
    return null;
  }

  const fileSize =
    typeof file.fileSize === "number" && file.fileSize > 0 ? Math.round(file.fileSize) : 1;

  return {
    fileKey,
    fileName,
    mimeType,
    fileSize,
    fileUrl: file.url?.trim() || undefined,
  };
}

/** Maps admin form payload to POST/PUT `/enquiries` API shape (strict backend schema). */
export function toApiCreateEnquiryBody(payload: CreateEnquiryPayload) {
  const attachments = payload.attachments
    ?.map(toApiAttachment)
    .filter((item): item is NonNullable<typeof item> => item != null);

  return {
    clientId: payload.clientId,
    enquiryDate: payload.enquiryDateTime,
    source: normalizeEnquirySourceForApi(payload.source),
    status: payload.enquiryStatus ?? "new",
    products: payload.productRequirements.map(toApiRequirement),
    originalMessage: payload.originalMessage?.trim() || undefined,
    attachments: attachments?.length ? attachments : undefined,
  };
}

export function toApiUpdateEnquiryBody(payload: UpdateEnquiryPayload) {
  return {
    clientId: payload.clientId,
    enquiryDate: payload.enquiryDateTime,
    source: normalizeEnquirySourceForApi(payload.source),
    status: payload.enquiryStatus,
    products: payload.productRequirements.map(toApiRequirement),
    originalMessage: payload.originalMessage?.trim() || undefined,
  };
}

export function enquirySourceLabel(source: EnquirySourceValue | string): string {
  const ui = normalizeEnquirySourceFromApi(source);
  const labels: Record<EnquirySourceValue, string> = {
    whatsapp: "WhatsApp",
    website: "Website",
    instagram: "Instagram",
    facebook: "Facebook",
    email: "Email",
    phone_call: "Phone Call",
    walk_in: "Walk-in",
    referral: "Referral",
    trade_exhibition: "Trade Exhibition",
    other: "Other",
  };
  return labels[ui] ?? String(source);
}

export function enquiryStatusLabel(status: EnquiryStatusValue): string {
  const labels: Record<string, string> = {
    new: "New",
    in_progress: "In Progress",
    quotation_created: "Quotation Created",
    closed: "Closed",
  };
  return labels[status] ?? status;
}

export function enquiryPurchaseStatusLabel(status: EnquiryPurchaseStatusValue): string {
  const labels: Record<string, string> = {
    pending: "Pending",
    purchased: "Purchased",
    not_purchased: "Not Purchased",
  };
  return labels[status] ?? status;
}