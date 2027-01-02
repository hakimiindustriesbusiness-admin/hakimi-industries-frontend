export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;
/** Integer for stable SSR/client copy (avoid float hydration mismatches). */
export const MEDIA_MAX_MB = 5;

/** Stricter limit for profile-style uploads (users). */
export const MEDIA_PROFILE_MAX_MB = 2;
export const MEDIA_ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MEDIA_IMAGE_ACCEPT_ATTR = MEDIA_ACCEPTED_IMAGE_TYPES.join(",");

export const MEDIA_ACCEPTED_DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
] as const;

/** Includes extensions for Safari / inconsistent `file.type` on pickers. */
export const MEDIA_DOCUMENT_ACCEPT_ATTR =
  ".pdf,.doc,.docx,.xls,.xlsx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain";

/** Enquiry (and similar) single-slot uploads: image or office document. */
export const MEDIA_ATTACHMENT_ACCEPT_ATTR = `${MEDIA_IMAGE_ACCEPT_ATTR},${MEDIA_DOCUMENT_ACCEPT_ATTR}`;

/** S3 folder names under `media/<module>/`. */
export const MEDIA_MODULES = {
  users: "users",
  logo: "logo",
  categories: "categories",
  products: "products",
  productPackaging: "product-packaging",
  enquiries: "enquiries",
  websiteMedia: "website-media",
} as const;

export type MediaModule = (typeof MEDIA_MODULES)[keyof typeof MEDIA_MODULES];

/** Modules that use {@link MEDIA_MAX_MB} (not profile limit). Includes literal ids so SSR/client stay aligned. */
const STANDARD_MEDIA_UPLOAD_MODULE_IDS: ReadonlySet<string> = new Set([
  MEDIA_MODULES.logo,
  MEDIA_MODULES.categories,
  MEDIA_MODULES.products,
  MEDIA_MODULES.productPackaging,
  "product-packaging",
  MEDIA_MODULES.enquiries,
  "enquiries",
  MEDIA_MODULES.websiteMedia,
  "website-media",
]);

export function mediaUploadMaxSizeMb(module: MediaModule): number {
  return STANDARD_MEDIA_UPLOAD_MODULE_IDS.has(module)
    ? MEDIA_MAX_MB
    : MEDIA_PROFILE_MAX_MB;
}