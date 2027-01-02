import type {
  CreateWebsiteMediaPayload,
  UpdateWebsiteMediaPayload,
  WebsiteMedia,
  WebsiteMediaButton,
  WebsiteMediaDetail,
  WebsiteMediaSlide,
  WebsiteMediaSignedMedia,
  WebsiteMediaSignedSlide,
} from "@/features/admin/media-management/website-media/types/website-media.types";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import { defaultContentLayout } from "@/features/admin/media-management/website-media/utils/website-media.defaults";
import { coerceWebsiteMediaDisplayType } from "@/lib/constants/website-media.constants";
import {
  ensureFormSlide,
  readSlideContentFields,
} from "@/features/admin/media-management/website-media/utils/website-media.slide-form";

function normalizeId(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.$oid === "string") return record.$oid;
    if (typeof record._id === "string") return record._id;
  }
  return "";
}

function normalizeSlide(row: WebsiteMediaSlide): WebsiteMediaSlide {
  return {
    ...row,
    _id: normalizeId(row._id),
    content: readSlideContentFields(row as WebsiteMediaSlide & Record<string, unknown>),
    contentLayout: row.contentLayout ?? defaultContentLayout(),
    buttons: (row.buttons ?? []).map((button) => normalizeButton(button)),
    isVisible: row.isVisible ?? true,
  };
}

function normalizeButton(button: WebsiteMediaButton): WebsiteMediaButton {
  return {
    ...button,
    _id: normalizeId(button._id),
    openInNewTab: Boolean(button.openInNewTab),
    isVisible: button.isVisible ?? true,
  };
}

function stripSignedFields(media: WebsiteMediaSignedMedia): WebsiteMediaSlide["media"] {
  const { storageUrl: _u, thumbnailUrl: _t, ...rest } = media;
  return rest;
}

export function normalizeWebsiteMedia(raw: WebsiteMedia): WebsiteMedia {
  return {
    ...raw,
    _id: normalizeId(raw._id),
    createdBy: normalizeId(raw.createdBy),
    updatedBy: normalizeId(raw.updatedBy),
    desktop: {
      ...raw.desktop,
      displayType: coerceWebsiteMediaDisplayType(raw.desktop.displayType),
      slides: raw.desktop.slides.map(normalizeSlide),
    },
    mobile: raw.mobile
      ? {
          ...raw.mobile,
          displayType: coerceWebsiteMediaDisplayType(raw.mobile.displayType),
          slides: raw.mobile.slides.map(normalizeSlide),
        }
      : null,
  };
}

export function normalizeWebsiteMediaDetail(raw: WebsiteMediaDetail): WebsiteMediaDetail {
  const base = normalizeWebsiteMedia(raw);
  return {
    ...base,
    desktop: {
      displayType: coerceWebsiteMediaDisplayType(raw.desktop.displayType),
      slides: raw.desktop.slides.map((slide) => normalizeSignedSlide(slide)),
    },
    mobile: raw.mobile
      ? {
          displayType: coerceWebsiteMediaDisplayType(raw.mobile.displayType),
          slides: raw.mobile.slides.map((slide) => normalizeSignedSlide(slide)),
        }
      : null,
  };
}

function normalizeSignedSlide(slide: WebsiteMediaSignedSlide): WebsiteMediaSignedSlide {
  return {
    ...normalizeSlide(slide),
    media: slide.media,
  };
}

function slidesToPayload(slides: WebsiteMediaFormValues["desktop"]["slides"]): WebsiteMediaSlide[] {
  return slides.map((slide, index) => {
    const normalized = ensureFormSlide(slide);
    return {
      ...(normalized._id ? { _id: normalized._id } : {}),
      media: normalized.media!,
      content: normalized.content,
      contentLayout: normalized.contentLayout,
      buttons: normalized.buttons.map((button, buttonIndex) => ({
        ...(button._id ? { _id: button._id } : {}),
        label: button.label.trim(),
        redirectType: button.redirectType,
        redirectUrl: button.redirectUrl.trim(),
        openInNewTab: Boolean(button.openInNewTab),
        style: button.style,
        isVisible: button.isVisible ?? true,
        sortOrder: button.sortOrder ?? buttonIndex + 1,
      })),
      isVisible: normalized.isVisible ?? true,
      sortOrder: normalized.sortOrder ?? index + 1,
    };
  }) as WebsiteMediaSlide[];
}

function devicePanelToPayload(panel: WebsiteMediaFormValues["desktop"]) {
  return {
    displayType: panel.displayType,
    slides: slidesToPayload(panel.slides),
  };
}

export function formValuesToCreatePayload(values: WebsiteMediaFormValues): CreateWebsiteMediaPayload {
  const displayMode = values.deviceSettings.displayMode;
  return {
    pageName: values.pageName.trim(),
    pageSlug: values.pageSlug.trim().toLowerCase(),
    status: values.status,
    deviceSettings: { displayMode },
    desktop: devicePanelToPayload(values.desktop),
    ...(displayMode === "separate" && values.mobile
      ? { mobile: devicePanelToPayload(values.mobile) }
      : {}),
  };
}

export function formValuesToUpdatePayload(values: WebsiteMediaFormValues): UpdateWebsiteMediaPayload {
  const displayMode = values.deviceSettings.displayMode;
  return {
    pageName: values.pageName.trim(),
    pageSlug: values.pageSlug.trim().toLowerCase(),
    status: values.status,
    deviceSettings: { displayMode },
    desktop: devicePanelToPayload(values.desktop),
    mobile: displayMode === "separate" && values.mobile ? devicePanelToPayload(values.mobile) : null,
  };
}

export function detailToFormValues(detail: WebsiteMediaDetail): WebsiteMediaFormValues {
  const mapSlides = (slides: WebsiteMediaSignedSlide[]) =>
    slides.map((slide) =>
      ensureFormSlide({
        _id: slide._id || undefined,
        media: slide.media.storageKey ? stripSignedFields(slide.media) : null,
        previewStorageUrl: slide.media.storageUrl ?? null,
        previewThumbnailUrl: slide.media.thumbnailUrl ?? null,
        content: readSlideContentFields(slide as WebsiteMediaSignedSlide & Record<string, unknown>),
        contentLayout: slide.contentLayout ?? defaultContentLayout(),
        buttons: slide.buttons.map((button) => ({
          ...button,
          _id: button._id || undefined,
        })),
        isVisible: slide.isVisible,
        sortOrder: slide.sortOrder,
      })
    );

  return {
    pageName: detail.pageName,
    pageSlug: detail.pageSlug,
    status: detail.status,
    deviceSettings: detail.deviceSettings,
    desktop: {
      displayType: coerceWebsiteMediaDisplayType(detail.desktop.displayType),
      slides: mapSlides(detail.desktop.slides),
    },
    mobile:
      detail.deviceSettings.displayMode === "separate" && detail.mobile
        ? {
            displayType: coerceWebsiteMediaDisplayType(detail.mobile.displayType),
            slides: mapSlides(detail.mobile.slides),
          }
        : undefined,
  };
}