import type {
  CreateProductPackagingPayload,
  PackagingAuditUser,
  PackagingImage,
  ProductPackaging,
  UpdateProductPackagingPayload,
} from "@/features/admin/sales/product-packaging/types/product-packaging.types";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";

function normalizeAuditUser(raw: unknown): PackagingAuditUser | string | null | undefined {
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

function normalizePackagingImage(raw: unknown): PackagingImage | null | undefined {
  if (raw == null) return raw === null ? null : undefined;
  if (typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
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
  const alt = typeof record.alt === "string" ? record.alt.trim() : undefined;
  if (!key) return undefined;
  const url = resolveMediaDisplayUrl({ key, url: urlRaw || undefined }) || urlRaw;
  if (!url) return undefined;
  return { key, url, alt: alt || undefined };
}

function normalizeNestedEntity(
  raw: unknown,
  kind: "product" | "variant"
): ProductPackaging["product"] | ProductPackaging["variant"] | undefined {
  if (raw == null || typeof raw !== "object") return undefined;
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
      : kind === "variant" && typeof record.variantName === "string"
        ? record.variantName
        : "";
  if (!id && !name) return undefined;
  const codeKey =
    kind === "product"
      ? typeof record.productCode === "string"
        ? record.productCode
        : undefined
      : typeof record.variantCode === "string"
        ? record.variantCode
        : undefined;
  return {
    _id: id || "",
    name: name || "—",
    ...(kind === "product"
      ? { productCode: codeKey }
      : { variantCode: codeKey }),
  } as ProductPackaging["product"] | ProductPackaging["variant"];
}

export function resolvePackagingIsStandard(
  record: ProductPackaging | (Record<string, unknown> & Partial<ProductPackaging>)
): boolean {
  const camel = record.isStandard;
  if (typeof camel === "boolean") return camel;
  const snake = (record as { is_standard?: unknown }).is_standard;
  if (typeof snake === "boolean") return snake;
  if (snake === 1 || snake === "true" || snake === "1") return true;
  if (camel === 1 || camel === "true" || camel === "1") return true;
  return false;
}

export function resolvePackagingShowOnClient(
  record: ProductPackaging | (Record<string, unknown> & Partial<ProductPackaging>)
): boolean {
  const camel = record.showOnClient;
  if (typeof camel === "boolean") return camel;
  const snake = (record as { show_on_client?: unknown }).show_on_client;
  if (typeof snake === "boolean") return snake;
  if (snake === 1 || snake === "true" || snake === "1") return true;
  if (camel === 1 || camel === "true" || camel === "1") return true;
  return false;
}

export function normalizeProductPackaging(raw: ProductPackaging): ProductPackaging {
  const record = raw as ProductPackaging & {
    productVariantId?: string;
    option?: string;
    type?: string;
    productVariant?: unknown;
  };

  const variantIdRaw = record.variantId ?? record.productVariantId;
  const variantId =
    variantIdRaw != null && String(variantIdRaw).trim() !== "" ? String(variantIdRaw) : undefined;
  const productIdRaw = record.productId ?? record.product?._id;
  const productId =
    productIdRaw != null && String(productIdRaw).trim() !== "" ? String(productIdRaw) : undefined;

  return {
    ...record,
    _id: String(record._id),
    packagingCode: record.packagingCode?.trim() ?? "",
    packagingOption:
      record.packagingOption?.trim() ??
      (typeof record.option === "string" ? record.option.trim() : ""),
    packagingType:
      record.packagingType?.trim() ??
      (typeof record.type === "string" ? record.type.trim() : ""),
    quantity:
      typeof record.quantity === "number" && Number.isFinite(record.quantity)
        ? record.quantity
        : 0,
    unit: typeof record.unit === "string" ? record.unit : "",
    sortOrder:
      typeof record.sortOrder === "number" && Number.isFinite(record.sortOrder)
        ? record.sortOrder
        : 0,
    status: record.status === "inactive" ? "inactive" : "active",
    showOnClient: resolvePackagingShowOnClient(record),
    isStandard: resolvePackagingIsStandard(record),
    image: normalizePackagingImage(record.image) ?? record.image ?? null,
    productId,
    variantId,
    product:
      normalizeNestedEntity(record.product, "product") ??
      (record.product as ProductPackaging["product"]),
    variant:
      normalizeNestedEntity(record.variant ?? record.productVariant, "variant") ??
      (record.variant as ProductPackaging["variant"]),
    createdBy: normalizeAuditUser(record.createdBy),
    updatedBy: normalizeAuditUser(record.updatedBy),
    referencedInFinalizedQuotations:
      record.referencedInFinalizedQuotations === true ||
      (typeof record.finalizedQuotationCount === "number" &&
        record.finalizedQuotationCount > 0),
    finalizedQuotationCount:
      typeof record.finalizedQuotationCount === "number"
        ? record.finalizedQuotationCount
        : undefined,
  };
}

export function storedMediaToPackagingImage(
  image: { key: string; url: string } | null,
  alt?: string
): PackagingImage | undefined {
  if (!image?.key || !image.url) return undefined;
  return {
    key: image.key,
    url: image.url,
    alt: alt?.trim() || undefined,
  };
}

export function toApiCreateProductPackagingBody(payload: CreateProductPackagingPayload) {
  const body: Record<string, unknown> = {
    packagingOption: payload.packagingOption.trim(),
    packagingType: payload.packagingType.trim(),
    quantity: payload.quantity,
    unit: payload.unit,
    sortOrder: payload.sortOrder ?? 1,
    status: payload.status ?? "active",
    showOnClient: payload.showOnClient ?? false,
    isStandard: payload.isStandard ?? false,
    image: payload.image,
  };
  if (payload.productId) body.productId = payload.productId;
  if (payload.variantId) body.variantId = payload.variantId;
  return body;
}

export function toApiUpdateProductPackagingBody(payload: UpdateProductPackagingPayload) {
  const body: Record<string, unknown> = {};
  if (payload.productId !== undefined) body.productId = payload.productId;
  if (payload.variantId !== undefined) body.variantId = payload.variantId;
  if (payload.packagingOption !== undefined) {
    body.packagingOption = payload.packagingOption.trim();
  }
  if (payload.packagingType !== undefined) body.packagingType = payload.packagingType.trim();
  if (payload.quantity !== undefined) body.quantity = payload.quantity;
  if (payload.unit !== undefined) body.unit = payload.unit;
  if (payload.sortOrder !== undefined) body.sortOrder = payload.sortOrder;
  if (payload.status !== undefined) body.status = payload.status;
  if (payload.showOnClient !== undefined) body.showOnClient = payload.showOnClient;
  if (payload.isStandard !== undefined) body.isStandard = payload.isStandard;
  if (payload.image !== undefined) body.image = payload.image;
  return body;
}