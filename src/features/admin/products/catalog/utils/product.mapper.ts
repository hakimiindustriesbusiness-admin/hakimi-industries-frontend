import {
  PRODUCT_GST_TYPE_OPTIONS,
  PRODUCT_GST_VALUE_MAX,
  PRODUCT_GST_VALUE_MIN,
  type ProductGstType,
} from "@/lib/constants/product-catalog.constants";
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

const PRODUCT_GST_TYPE_SET = new Set<ProductGstType>(
  PRODUCT_GST_TYPE_OPTIONS.map((option) => option.value)
);

function normalizeProductGstType(value: unknown): ProductGstType {
  if (typeof value === "string" && PRODUCT_GST_TYPE_SET.has(value as ProductGstType)) {
    return value as ProductGstType;
  }
  return "percentage";
}

function normalizeProductGstValue(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  return Math.min(PRODUCT_GST_VALUE_MAX, Math.max(PRODUCT_GST_VALUE_MIN, value));
}

function normalizeHsnCode(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeGstApplicable(value: unknown): boolean {
  if (value === false) {
    return false;
  }
  if (value === true) {
    return true;
  }
  return true;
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
    hsnCode: normalizeHsnCode(raw.hsnCode),
    gstApplicable:
      raw.gstApplicable === undefined ? true : normalizeGstApplicable(raw.gstApplicable),
    gstType: normalizeProductGstType(raw.gstType),
    gstValue: normalizeProductGstValue(raw.gstValue),
  };
}

export function productGstPayloadFromForm(values: {
  hsnCode?: string;
  gstApplicable: boolean;
  gstType: ProductGstType;
  gstValue: number;
}): {
  hsnCode: string | null;
  gstApplicable: boolean;
  gstType: ProductGstType;
  gstValue: number;
} {
  return {
    hsnCode: values.hsnCode?.trim() ? values.hsnCode.trim() : null,
    gstApplicable: values.gstApplicable,
    gstType: values.gstType,
    gstValue: normalizeProductGstValue(values.gstValue),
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
    hsnCode: payload.hsnCode ?? null,
    gstApplicable: payload.gstApplicable ?? true,
    gstType: normalizeProductGstType(payload.gstType),
    gstValue: normalizeProductGstValue(payload.gstValue),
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
  if (payload.hsnCode !== undefined) {
    body.hsnCode = normalizeHsnCode(payload.hsnCode);
  }
  if (payload.gstApplicable !== undefined) {
    body.gstApplicable = payload.gstApplicable;
  }
  if (payload.gstType !== undefined) {
    body.gstType = normalizeProductGstType(payload.gstType);
  }
  if (payload.gstValue !== undefined) {
    body.gstValue = normalizeProductGstValue(payload.gstValue);
  }
  return body;
}