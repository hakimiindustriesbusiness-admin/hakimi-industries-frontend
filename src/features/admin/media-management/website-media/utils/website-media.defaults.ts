import type {
  WebsiteMediaButton,
  WebsiteMediaContentLayout,
  WebsiteMediaDevicePanel,
  WebsiteMediaSlide,
} from "@/features/admin/media-management/website-media/types/website-media.types";
import type {
  WebsiteMediaDisplayType,
  WebsiteMediaSlideMediaType,
} from "@/lib/constants/website-media.constants";

export function slugifyPageName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function defaultResponsiveFontSizes() {
  return { desktop: 48, tablet: 36, mobile: 28 };
}

export function defaultSubTitleFontSizes() {
  return { desktop: 20, tablet: 18, mobile: 16 };
}

export function defaultContentLayout(): WebsiteMediaContentLayout {
  return {
    position: { horizontal: "center", vertical: "center" },
    textAlignment: "center",
    titleStyle: {
      fontFamily: "inherit",
      fontSize: defaultResponsiveFontSizes(),
      fontWeight: 700,
      color: "#ffffff",
    },
    subTitleStyle: {
      fontFamily: "inherit",
      fontSize: defaultSubTitleFontSizes(),
      fontWeight: 400,
      color: "#ffffff",
    },
    buttonLayout: {
      alignment: "center",
      direction: "horizontal",
      gap: 12,
    },
  };
}

export function defaultButtonStyle() {
  return {
    fontFamily: "inherit",
    fontSize: 16,
    fontWeight: 600,
    textColor: "#ffffff",
    backgroundColor: "#1e3a5f",
    width: null as number | null,
    height: null as number | null,
    borderRadius: 8,
  };
}

export function createEmptyButton(sortOrder = 1): WebsiteMediaButton {
  return {
    _id: "",
    label: "Learn more",
    redirectType: "internal",
    redirectUrl: "/",
    openInNewTab: false,
    style: defaultButtonStyle(),
    isVisible: true,
    sortOrder,
  };
}

const EMPTY_MEDIA_PLACEHOLDER = {
  mediaType: "image" as WebsiteMediaSlideMediaType,
  originalName: "",
  fileName: "",
  storageKey: "",
  thumbnailKey: null as string | null,
  mimeType: "",
  fileSize: 0,
  width: null as number | null,
  height: null as number | null,
  duration: null as number | null,
};

export function createEmptySlide(options?: {
  mediaType?: WebsiteMediaSlideMediaType;
  sortOrder?: number;
}): WebsiteMediaSlide {
  const mediaType = options?.mediaType ?? "image";
  return {
    _id: "",
    media: { ...EMPTY_MEDIA_PLACEHOLDER, mediaType },
    content: { title: null, subTitle: null },
    contentLayout: defaultContentLayout(),
    buttons: [],
    isVisible: true,
    sortOrder: options?.sortOrder ?? 1,
  };
}

export function defaultDevicePanel(displayType: WebsiteMediaDisplayType): WebsiteMediaDevicePanel {
  if (displayType === "carousel") {
    return {
      displayType,
      slides: [createEmptySlide({ sortOrder: 1 }), createEmptySlide({ sortOrder: 2 })],
    };
  }
  const mediaType = displayType === "video" ? "video" : "image";
  return {
    displayType,
    slides: [createEmptySlide({ mediaType, sortOrder: 1 })],
  };
}

export function minSlidesForDisplayType(displayType: WebsiteMediaDisplayType): number {
  if (displayType === "carousel") return 2;
  return 1;
}

export function maxSlidesForDisplayType(displayType: WebsiteMediaDisplayType): number {
  if (displayType === "carousel") return 50;
  return 1;
}

export function resizeSlidesForDisplayType(
  slides: WebsiteMediaSlide[],
  displayType: WebsiteMediaDisplayType
): WebsiteMediaSlide[] {
  const min = minSlidesForDisplayType(displayType);
  const max = maxSlidesForDisplayType(displayType);
  let next = [...slides];
  if (displayType === "single_image" && next[0]) {
    next[0] = {
      ...next[0],
      media: { ...next[0].media, mediaType: "image" },
    };
  }
  if (displayType === "video" && next[0]) {
    next[0] = {
      ...next[0],
      media: { ...next[0].media, mediaType: "video" },
    };
  }
  while (next.length < min) {
    next.push(createEmptySlide({ sortOrder: next.length + 1 }));
  }
  if (next.length > max) {
    next = next.slice(0, max);
  }
  return next.map((slide, index) => ({ ...slide, sortOrder: index + 1 }));
}