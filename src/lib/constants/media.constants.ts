export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;
export const MEDIA_MAX_MB = MEDIA_MAX_BYTES / (1024 * 1024);
export const MEDIA_ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MEDIA_IMAGE_ACCEPT_ATTR = MEDIA_ACCEPTED_IMAGE_TYPES.join(",");

/** S3 folder names under `media/<module>/`. */
export const MEDIA_MODULES = {
  users: "users",
  logo: "logo",
  categories: "categories",
  products: "products",
} as const;

export type MediaModule = (typeof MEDIA_MODULES)[keyof typeof MEDIA_MODULES];