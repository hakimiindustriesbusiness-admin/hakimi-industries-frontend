export const WEBSITE_MEDIA_MODULE_ID = "website-media";
export const WEBSITE_MEDIA_QUERY_KEY = "website-media";

export const WEBSITE_MEDIA_DISPLAY_MODES = ["both", "separate"] as const;
export type WebsiteMediaDisplayMode = (typeof WEBSITE_MEDIA_DISPLAY_MODES)[number];

export const WEBSITE_MEDIA_DISPLAY_TYPES = ["single_image", "video", "carousel"] as const;
export type WebsiteMediaDisplayType = (typeof WEBSITE_MEDIA_DISPLAY_TYPES)[number];

export function coerceWebsiteMediaDisplayType(value: unknown): WebsiteMediaDisplayType {
  if (
    typeof value === "string" &&
    (WEBSITE_MEDIA_DISPLAY_TYPES as readonly string[]).includes(value)
  ) {
    return value as WebsiteMediaDisplayType;
  }
  return "single_image";
}

export const WEBSITE_MEDIA_SLIDE_MEDIA_TYPES = ["image", "video"] as const;
export type WebsiteMediaSlideMediaType = (typeof WEBSITE_MEDIA_SLIDE_MEDIA_TYPES)[number];

export const WEBSITE_MEDIA_STATUS_VALUES = ["active", "inactive"] as const;
export type WebsiteMediaStatus = (typeof WEBSITE_MEDIA_STATUS_VALUES)[number];

export const WEBSITE_MEDIA_REDIRECT_TYPES = [
  "internal",
  "external",
  "phone",
  "email",
] as const;
export type WebsiteMediaRedirectType = (typeof WEBSITE_MEDIA_REDIRECT_TYPES)[number];

export const WEBSITE_MEDIA_LAYOUT_HORIZONTAL = ["start", "center", "end"] as const;
export const WEBSITE_MEDIA_TEXT_ALIGNMENT = ["left", "center", "right"] as const;
export const WEBSITE_MEDIA_BUTTON_ALIGNMENT = ["start", "center", "end"] as const;
export const WEBSITE_MEDIA_BUTTON_DIRECTION = ["horizontal", "vertical"] as const;

export const WEBSITE_MEDIA_PAGE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const WEBSITE_MEDIA_DISPLAY_TYPE_LABELS: Record<WebsiteMediaDisplayType, string> = {
  single_image: "Single image",
  video: "Video",
  carousel: "Carousel",
};

export const WEBSITE_MEDIA_DISPLAY_MODE_LABELS: Record<WebsiteMediaDisplayMode, string> = {
  both: "Same for desktop & mobile",
  separate: "Separate desktop & mobile",
};

export const WEBSITE_MEDIA_REDIRECT_TYPE_LABELS: Record<WebsiteMediaRedirectType, string> = {
  internal: "Internal page",
  external: "External URL",
  phone: "Phone",
  email: "Email",
};

export const WEBSITE_MEDIA_LIST_SORT_FIELDS = [
  "pageName",
  "pageSlug",
  "status",
  "createdAt",
  "updatedAt",
] as const;
export type WebsiteMediaListSortField = (typeof WEBSITE_MEDIA_LIST_SORT_FIELDS)[number];