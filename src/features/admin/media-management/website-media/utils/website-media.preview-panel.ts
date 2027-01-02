import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import { defaultContentLayout } from "@/features/admin/media-management/website-media/utils/website-media.defaults";
import { coerceWebsiteMediaDisplayType } from "@/lib/constants/website-media.constants";
import {
  ensureFormSlide,
  readSlideContentFields,
} from "@/features/admin/media-management/website-media/utils/website-media.slide-form";

export type WebsiteMediaPreviewDevicePanel = WebsiteMediaFormValues["desktop"];

/** Colours stored as `inherit` need a concrete value on the admin preview stage. */
export function resolveWebsiteMediaPreviewColor(
  color: string | undefined | null,
  fallback = "#ffffff"
): string {
  const value = color?.trim();
  if (!value || value === "inherit") return fallback;
  return value;
}

function normalizeSlide(
  slide: WebsiteMediaPreviewDevicePanel["slides"][number]
): WebsiteMediaPreviewDevicePanel["slides"][number] {
  return ensureFormSlide({
    ...slide,
    content: readSlideContentFields(slide),
    contentLayout: slide.contentLayout ?? defaultContentLayout(),
    buttons: (slide.buttons ?? []).map((button) => ({
      ...button,
      isVisible: button.isVisible ?? true,
      style: button.style,
    })),
    isVisible: slide.isVisible ?? true,
  });
}

/** Ensure preview always receives slides with copy, layout, and buttons even when form state is partial. */
export function normalizeWebsiteMediaPreviewPanel(
  panel: WebsiteMediaPreviewDevicePanel | undefined | null
): WebsiteMediaPreviewDevicePanel {
  const displayType = coerceWebsiteMediaDisplayType(panel?.displayType);

  if (!panel?.slides?.length) {
    return {
      displayType,
      slides: [],
    };
  }

  return {
    displayType,
    slides: panel.slides.map(normalizeSlide),
  };
}