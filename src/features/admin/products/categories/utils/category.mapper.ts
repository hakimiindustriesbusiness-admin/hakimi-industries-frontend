import type { StoredMediaObject } from "@/types/media.types";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import type {
  CategoryImage,
  CreateCategoryPayload,
  PublicCategoryDetail,
  UpdateCategoryPayload,
} from "@/features/admin/products/categories/types/category.types";

function normalizeCategoryImage(
  image: unknown
): CategoryImage | null | undefined {
  if (image == null) {
    return image === null ? null : undefined;
  }
  if (typeof image !== "object") {
    return undefined;
  }
  const record = image as Record<string, unknown>;
  const key =
    typeof record.key === "string"
      ? record.key
      : typeof record.objectKey === "string"
        ? record.objectKey
        : "";
  const urlRaw =
    typeof record.url === "string"
      ? record.url
      : typeof record.objectURL === "string"
        ? record.objectURL
        : "";
  const alt = typeof record.alt === "string" ? record.alt : "";
  if (!key) {
    return undefined;
  }
  const url = resolveMediaDisplayUrl({ key, url: urlRaw || undefined }) || urlRaw;
  if (!url) {
    return undefined;
  }
  return { key, url, alt: alt || "Category image" };
}

export function normalizeCategoryDetail(raw: PublicCategoryDetail): PublicCategoryDetail {
  const parentId =
    raw.parentId == null
      ? null
      : typeof raw.parentId === "string"
        ? raw.parentId
        : String(raw.parentId);

  return {
    ...raw,
    _id: String(raw._id),
    parentId,
    image: normalizeCategoryImage(raw.image) ?? raw.image ?? null,
    parent: raw.parent
      ? {
          ...raw.parent,
          _id: String(raw.parent._id),
        }
      : raw.parent ?? null,
  };
}

export function storedMediaToCategoryImage(
  media: StoredMediaObject | null | undefined,
  alt: string
): CategoryImage | undefined {
  if (!media?.key?.trim()) {
    return undefined;
  }
  const key = media.key.trim();
  const url = resolveMediaDisplayUrl({ key, url: media.url }) || media.url?.trim();
  if (!url) {
    return undefined;
  }
  return {
    key,
    url,
    alt: alt.trim() || "Category image",
  };
}

export function toApiCreateCategoryBody(payload: CreateCategoryPayload): CreateCategoryPayload {
  const body: CreateCategoryPayload = {
    name: payload.name.trim(),
    description: payload.description?.trim() || undefined,
    parentId: payload.parentId ?? null,
  };
  if (payload.sortOrder !== undefined) {
    body.sortOrder = payload.sortOrder;
  }
  if (payload.image?.key) {
    body.image = payload.image;
  }
  return body;
}

export function toApiUpdateCategoryBody(payload: UpdateCategoryPayload): UpdateCategoryPayload {
  const body: UpdateCategoryPayload = {};
  if (payload.name !== undefined) {
    body.name = payload.name.trim();
  }
  if (payload.description !== undefined) {
    const trimmed = payload.description.trim();
    body.description = trimmed || undefined;
  }
  if (payload.parentId !== undefined) {
    body.parentId = payload.parentId;
  }
  if (payload.sortOrder !== undefined) {
    body.sortOrder = payload.sortOrder;
  }
  if (payload.image !== undefined) {
    body.image = payload.image;
  }
  return body;
}