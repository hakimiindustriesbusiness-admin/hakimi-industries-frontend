import type {
  BusinessCategory,
  BusinessCategoryAuditUser,
  CreateBusinessCategoryPayload,
  UpdateBusinessCategoryPayload,
} from "@/features/admin/contact-management/business-categories/types/business-category.types";

function normalizeAuditUser(raw: unknown): BusinessCategoryAuditUser | string | null | undefined {
  if (raw == null) return raw === null ? null : undefined;
  if (typeof raw === "string") return raw.trim() || undefined;
  if (typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  const name =
    typeof record.name === "string"
      ? record.name
      : typeof record.fullName === "string"
        ? record.fullName
        : undefined;
  const email = typeof record.email === "string" ? record.email : undefined;
  const id =
    typeof record._id === "string"
      ? record._id
      : typeof record.id === "string"
        ? record.id
        : undefined;
  if (!name && !email && !id) return undefined;
  return { _id: id, name, email };
}

function resolveStatus(raw: unknown): BusinessCategory["status"] {
  if (raw === "inactive" || raw === false) return "inactive";
  return "active";
}

function resolveName(record: Record<string, unknown>): string {
  if (typeof record.name === "string" && record.name.trim()) return record.name.trim();
  if (typeof record.categoryName === "string" && record.categoryName.trim()) {
    return record.categoryName.trim();
  }
  return "";
}

function resolveCategoryCode(record: Record<string, unknown>): string {
  if (typeof record.categoryCode === "string") return record.categoryCode;
  if (typeof record.code === "string") return record.code;
  return "";
}

export function normalizeBusinessCategory(raw: unknown): BusinessCategory {
  const record = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const id =
    typeof record._id === "string"
      ? record._id
      : typeof record.id === "string"
        ? record.id
        : "";

  const sortOrderRaw = record.sortOrder;
  const sortOrder =
    typeof sortOrderRaw === "number" && Number.isFinite(sortOrderRaw) ? sortOrderRaw : 1;

  return {
    _id: id,
    categoryCode: resolveCategoryCode(record),
    name: resolveName(record),
    description:
      typeof record.description === "string" ? record.description.trim() || undefined : undefined,
    sortOrder,
    status: resolveStatus(record.status ?? record.isActive),
    createdAt: typeof record.createdAt === "string" ? record.createdAt : "",
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : "",
    createdBy: normalizeAuditUser(record.createdBy),
    updatedBy: normalizeAuditUser(record.updatedBy),
  };
}

export function toApiCreateBusinessCategoryBody(payload: CreateBusinessCategoryPayload) {
  return {
    name: payload.name.trim(),
    description: payload.description?.trim() || undefined,
    sortOrder: payload.sortOrder,
    status: payload.status,
  };
}

export function toApiUpdateBusinessCategoryBody(payload: UpdateBusinessCategoryPayload) {
  return {
    name: payload.name.trim(),
    description: payload.description?.trim() || undefined,
    sortOrder: payload.sortOrder,
    status: payload.status,
  };
}

export function formatBusinessCategoryAuditUser(
  user: BusinessCategoryAuditUser | string | null | undefined
): string {
  if (user == null) return "—";
  if (typeof user === "string") return user.trim() || "—";
  return user.name?.trim() || user.email?.trim() || user._id || "—";
}