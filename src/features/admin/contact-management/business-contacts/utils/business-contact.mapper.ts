import type {
  BusinessContact,
  BusinessContactCategoryRef,
  CreateBusinessContactPayload,
  UpdateBusinessContactPayload,
} from "@/features/admin/contact-management/business-contacts/types/business-contact.types";
import type { BusinessContactPostalAddress } from "@/features/admin/contact-management/business-contacts/types/business-contact.types";

function normalizeCategoryRef(raw: unknown): BusinessContactCategoryRef | null | undefined {
  if (raw == null) return raw === null ? null : undefined;
  if (typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  const id =
    typeof record._id === "string"
      ? record._id
      : typeof record.id === "string"
        ? record.id
        : "";
  const name =
    typeof record.name === "string"
      ? record.name
      : typeof record.categoryName === "string"
        ? record.categoryName
        : "";
  if (!id && !name) return undefined;
  const categoryCode =
    typeof record.categoryCode === "string" ? record.categoryCode : undefined;
  return { _id: id, name, categoryCode };
}

function resolveContactCode(record: Record<string, unknown>): string {
  if (typeof record.contactCode === "string") return record.contactCode;
  if (typeof record.code === "string") return record.code;
  return "";
}

function resolveName(record: Record<string, unknown>): string {
  if (typeof record.name === "string" && record.name.trim()) return record.name.trim();
  if (typeof record.contactName === "string" && record.contactName.trim()) {
    return record.contactName.trim();
  }
  return "";
}

function resolvePhone(record: Record<string, unknown>): string {
  if (typeof record.phoneNumber === "string") return record.phoneNumber.trim();
  if (typeof record.phone === "string") return record.phone.trim();
  return "";
}

function normalizePostalAddress(raw: unknown): BusinessContactPostalAddress | undefined {
  if (raw == null || typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  return {
    addressLine1:
      typeof record.addressLine1 === "string" ? record.addressLine1.trim() || null : null,
    addressLine2:
      typeof record.addressLine2 === "string" ? record.addressLine2.trim() || null : null,
    city: typeof record.city === "string" ? record.city.trim() || null : null,
    state: typeof record.state === "string" ? record.state.trim() || null : null,
    stateCode:
      typeof record.stateCode === "string" ? record.stateCode.trim() || null : null,
    pincode: typeof record.pincode === "string" ? record.pincode.trim() || null : null,
    country: typeof record.country === "string" ? record.country.trim() || null : null,
  };
}

function resolveCategoryId(record: Record<string, unknown>): string {
  if (typeof record.businessCategoryId === "string") return record.businessCategoryId;
  const nested = normalizeCategoryRef(record.businessCategory);
  return nested?._id ?? "";
}

export function normalizeBusinessContact(raw: unknown): BusinessContact {
  const record = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const id =
    typeof record._id === "string"
      ? record._id
      : typeof record.id === "string"
        ? record.id
        : "";

  const businessCategory = normalizeCategoryRef(record.businessCategory);

  return {
    _id: id,
    contactCode: resolveContactCode(record),
    name: resolveName(record),
    phoneNumber: resolvePhone(record),
    email:
      typeof record.email === "string" ? record.email.trim() || undefined : undefined,
    businessCategoryId: resolveCategoryId(record),
    businessCategory,
    status: record.status === "inactive" ? "inactive" : "active",
    gstin: typeof record.gstin === "string" ? record.gstin.trim() || null : null,
    billingAddress: normalizePostalAddress(record.billingAddress),
    shippingAddress: normalizePostalAddress(record.shippingAddress),
    createdAt: typeof record.createdAt === "string" ? record.createdAt : "",
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : "",
  };
}

export function businessContactCategoryName(contact: BusinessContact): string {
  return contact.businessCategory?.name?.trim() || "—";
}

export function toApiCreateBusinessContactBody(payload: CreateBusinessContactPayload) {
  return {
    name: payload.name.trim(),
    phoneNumber: payload.phoneNumber.trim(),
    businessCategoryId: payload.businessCategoryId,
    email: payload.email?.trim() || undefined,
    status: payload.status,
  };
}

export function toApiUpdateBusinessContactBody(payload: UpdateBusinessContactPayload) {
  return toApiCreateBusinessContactBody(payload);
}