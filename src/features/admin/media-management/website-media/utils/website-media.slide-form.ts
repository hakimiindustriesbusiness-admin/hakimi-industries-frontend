import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import {
  createEmptyButton,
  createEmptySlide,
  defaultContentLayout,
} from "@/features/admin/media-management/website-media/utils/website-media.defaults";
import { coerceWebsiteMediaDisplayType } from "@/lib/constants/website-media.constants";

export type WebsiteMediaFormSlide = WebsiteMediaFormValues["desktop"]["slides"][number];
export type WebsiteMediaFormButton = WebsiteMediaFormSlide["buttons"][number];

function readNullableString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed) return trimmed;
    }
  }
  return null;
}

/** Normalize API / partial slide shapes so headline copy always round-trips. */
export function readSlideContentFields(
  slide: WebsiteMediaFormSlide | (WebsiteMediaFormSlide & Record<string, unknown>)
): WebsiteMediaFormSlide["content"] {
  const contentRecord =
    slide.content && typeof slide.content === "object"
      ? (slide.content as Record<string, unknown>)
      : undefined;
  const slideRecord = slide as Record<string, unknown>;

  return {
    title: readNullableString(contentRecord?.title, slideRecord.title, contentRecord?.headline),
    subTitle: readNullableString(
      contentRecord?.subTitle,
      contentRecord?.subtitle,
      contentRecord?.description,
      slideRecord.subTitle,
      slideRecord.subtitle
    ),
  };
}

export function ensureFormButton(
  button: Partial<WebsiteMediaFormButton>,
  index: number
): WebsiteMediaFormButton {
  const base = createEmptyButton(index + 1);
  return {
    ...base,
    ...button,
    _id: button._id || undefined,
    label: button.label?.trim() ? button.label.trim() : base.label,
    redirectUrl: button.redirectUrl?.trim() ? button.redirectUrl.trim() : base.redirectUrl,
    redirectType: button.redirectType ?? base.redirectType,
    openInNewTab: button.openInNewTab ?? false,
    isVisible: button.isVisible ?? true,
    sortOrder: button.sortOrder ?? index + 1,
    style: {
      ...base.style,
      ...button.style,
      fontFamily: button.style?.fontFamily?.trim() || base.style.fontFamily,
      textColor: button.style?.textColor?.trim() || base.style.textColor,
      backgroundColor: button.style?.backgroundColor?.trim() || base.style.backgroundColor,
    },
  };
}

export function ensureFormSlide(slide: Partial<WebsiteMediaFormSlide>): WebsiteMediaFormSlide {
  const fallback = createEmptySlide();
  const merged = { ...fallback, ...slide } as WebsiteMediaFormSlide & Record<string, unknown>;
  const buttons = (slide.buttons ?? fallback.buttons ?? []).map((button, index) =>
    ensureFormButton(button, index)
  );

  return {
    _id: slide._id,
    media: slide.media ?? null,
    previewStorageUrl: slide.previewStorageUrl ?? null,
    previewThumbnailUrl: slide.previewThumbnailUrl ?? null,
    content: readSlideContentFields(merged),
    contentLayout: slide.contentLayout ?? fallback.contentLayout ?? defaultContentLayout(),
    buttons,
    isVisible: slide.isVisible ?? true,
    sortOrder: slide.sortOrder ?? fallback.sortOrder ?? 1,
  };
}

export type WebsiteMediaPanelPath = "desktop" | "mobile";

type DevicePanelFormValues = WebsiteMediaFormValues["desktop"];

/** Merge watched + stored RHF values so `displayType` survives nested slide-only updates. */
export function resolveDevicePanelFormValues(
  watched: Partial<DevicePanelFormValues> | undefined,
  stored: Partial<DevicePanelFormValues> | undefined
): DevicePanelFormValues {
  const displayType = coerceWebsiteMediaDisplayType(
    watched?.displayType ?? stored?.displayType
  );
  const rawSlides =
    watched?.slides?.length
      ? watched.slides
      : stored?.slides?.length
        ? stored.slides
        : null;
  const slides = rawSlides?.length
    ? rawSlides.map((slide) => ensureFormSlide(slide))
    : [ensureFormSlide(createEmptySlide())];
  return { displayType, slides };
}