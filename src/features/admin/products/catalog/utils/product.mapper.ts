import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import type { StoredMediaObject } from "@/types/media.types";
import type {
  AdminProduct,
  CreateProductPayload,
  ProductGalleryImage,
  ProductImage,
  ProductSeo,
  UpdateProductPayload,
} from "@/features/admin/products/catalog/types/product.types";

function normalizeProductImage(image: unknown): ProductImage | undefined {
  if (image == null || typeof image !== "object") {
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
  return { key, url, alt: alt || "Product image" };
}

function normalizeGalleryImage(image: unknown): ProductGalleryImage | undefined {
  const base = normalizeProductImage(image);
  if (!base || typeof image !== "object") {
    return undefined;
  }
  const sortOrderRaw = (image as Record<string, unknown>).sortOrder;
  const sortOrder =
    typeof sortOrderRaw === "number" && Number.isFinite(sortOrderRaw) ? sortOrderRaw : 0;
  return { ...base, sortOrder };
}

function normalizeSeo(seo: unknown): ProductSeo {
  if (seo == null || typeof seo !== "object") {
    return { metaTitle: "", metaDescription: "", metaKeywords: [] };
  }
  const record = seo as Record<string, unknown>;
  const metaKeywords = Array.isArray(record.metaKeywords)
    ? record.metaKeywords
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
  return {
    metaTitle: typeof record.metaTitle === "string" ? record.metaTitle : "",
    metaDescription: typeof record.metaDescription === "string" ? record.metaDescription : "",
    metaKeywords,
  };
}

export function normalizeProductDetail(raw: AdminProduct): AdminProduct {
  const thumbnail =
    normalizeProductImage(raw.thumbnailImage) ?? {
      key: "",
      url: "",
      alt: "Product image",
    };
  const galleryImages = Array.isArray(raw.galleryImages)
    ? raw.galleryImages
        .map((item) => normalizeGalleryImage(item))
        .filter((item): item is ProductGalleryImage => item != null)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.key.localeCompare(b.key))
    : [];

  return {
    ...raw,
    _id: String(raw._id),
    categoryId: String(raw.categoryId),
    subcategoryId: String(raw.subcategoryId),
    thumbnailImage: thumbnail,
    galleryImages,
    seo: normalizeSeo(raw.seo),
    productCode: raw.productCode?.toUpperCase?.() ?? raw.productCode,
  };
}

export function storedMediaToProductImage(
  media: StoredMediaObject | null | undefined,
  alt: string
): ProductImage | undefined {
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
    alt: alt.trim() || "Product image",
  };
}

function normalizeSeoPayload(seo: ProductSeo): ProductSeo {
  return {
    metaTitle: seo.metaTitle.trim(),
    metaDescription: seo.metaDescription.trim(),
    metaKeywords: seo.metaKeywords.map((keyword) => keyword.trim()).filter(Boolean),
  };
}

export function toApiCreateProductBody(payload: CreateProductPayload): CreateProductPayload {
  return {
    name: payload.name.trim(),
    categoryId: payload.categoryId,
    subcategoryId: payload.subcategoryId,
    shortDescription: payload.shortDescription.trim(),
    fullDescription: payload.fullDescription.trim(),
    thumbnailImage: payload.thumbnailImage,
    galleryImages: payload.galleryImages ?? [],
    status: payload.status,
    sortOrder: payload.sortOrder,
    isFeatured: payload.isFeatured,
    seo: normalizeSeoPayload(payload.seo),
  };
}

export function toApiUpdateProductBody(payload: UpdateProductPayload): UpdateProductPayload {
  const body: UpdateProductPayload = {};
  if (payload.name !== undefined) {
    body.name = payload.name.trim();
  }
  if (payload.categoryId !== undefined) {
    body.categoryId = payload.categoryId;
  }
  if (payload.subcategoryId !== undefined) {
    body.subcategoryId = payload.subcategoryId;
  }
  if (payload.shortDescription !== undefined) {
    body.shortDescription = payload.shortDescription.trim();
  }
  if (payload.fullDescription !== undefined) {
    body.fullDescription = payload.fullDescription.trim();
  }
  if (payload.thumbnailImage !== undefined) {
    body.thumbnailImage = payload.thumbnailImage;
  }
  if (payload.galleryImages !== undefined) {
    body.galleryImages = payload.galleryImages;
  }
  if (payload.status !== undefined) {
    body.status = payload.status;
  }
  if (payload.sortOrder !== undefined) {
    body.sortOrder = payload.sortOrder;
  }
  if (payload.isFeatured !== undefined) {
    body.isFeatured = payload.isFeatured;
  }
  if (payload.seo !== undefined) {
    body.seo = normalizeSeoPayload(payload.seo);
  }
  return body;
}