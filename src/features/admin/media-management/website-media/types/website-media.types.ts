import type {
  WebsiteMediaDisplayMode,
  WebsiteMediaDisplayType,
  WebsiteMediaListSortField,
  WebsiteMediaRedirectType,
  WebsiteMediaSlideMediaType,
  WebsiteMediaStatus,
} from "@/lib/constants/website-media.constants";

export interface ResponsiveFontSizes {
  desktop: number;
  tablet: number;
  mobile: number;
}

export interface WebsiteMediaTextStyle {
  fontFamily: string;
  fontSize: ResponsiveFontSizes;
  fontWeight: number;
  color: string;
}

export type WebsiteMediaLayoutAxis = "start" | "center" | "end";
export type WebsiteMediaTextAlignment = "left" | "center" | "right";
export type WebsiteMediaButtonAlignment = WebsiteMediaLayoutAxis;
export type WebsiteMediaButtonDirection = "horizontal" | "vertical";

export interface WebsiteMediaContentLayout {
  position: {
    horizontal: WebsiteMediaLayoutAxis;
    vertical: WebsiteMediaLayoutAxis;
  };
  textAlignment: WebsiteMediaTextAlignment;
  titleStyle: WebsiteMediaTextStyle;
  subTitleStyle: WebsiteMediaTextStyle;
  buttonLayout: {
    alignment: WebsiteMediaButtonAlignment;
    direction: WebsiteMediaButtonDirection;
    gap: number;
  };
}

export interface WebsiteMediaSlideContent {
  title: string | null;
  subTitle: string | null;
}

export interface WebsiteMediaSlideMedia {
  mediaType: WebsiteMediaSlideMediaType;
  originalName: string;
  fileName: string;
  storageKey: string;
  thumbnailKey: string | null;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  duration: number | null;
}

export interface WebsiteMediaSignedMedia extends WebsiteMediaSlideMedia {
  storageUrl?: string | null;
  thumbnailUrl?: string | null;
}

export interface WebsiteMediaButtonStyle {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  textColor: string;
  backgroundColor: string;
  width: number | null;
  height: number | null;
  borderRadius: number;
}

export interface WebsiteMediaButton {
  _id: string;
  label: string;
  redirectType: WebsiteMediaRedirectType;
  redirectUrl: string;
  openInNewTab: boolean;
  style: WebsiteMediaButtonStyle;
  isVisible: boolean;
  sortOrder: number;
}

export interface WebsiteMediaSlide {
  _id: string;
  media: WebsiteMediaSlideMedia;
  content: WebsiteMediaSlideContent;
  contentLayout: WebsiteMediaContentLayout;
  buttons: WebsiteMediaButton[];
  isVisible: boolean;
  sortOrder: number;
}

export interface WebsiteMediaSignedSlide extends Omit<WebsiteMediaSlide, "media"> {
  media: WebsiteMediaSignedMedia;
}

export interface WebsiteMediaDevicePanel {
  displayType: WebsiteMediaDisplayType;
  slides: WebsiteMediaSlide[];
}

export interface WebsiteMediaSignedDevicePanel {
  displayType: WebsiteMediaDisplayType;
  slides: WebsiteMediaSignedSlide[];
}

export interface WebsiteMediaDeviceSettings {
  displayMode: WebsiteMediaDisplayMode;
}

export interface WebsiteMedia {
  _id: string;
  pageName: string;
  pageSlug: string;
  deviceSettings: WebsiteMediaDeviceSettings;
  desktop: WebsiteMediaDevicePanel;
  mobile: WebsiteMediaDevicePanel | null;
  status: WebsiteMediaStatus;
  isDeleted: boolean;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WebsiteMediaDetail extends Omit<WebsiteMedia, "desktop" | "mobile"> {
  desktop: WebsiteMediaSignedDevicePanel;
  mobile: WebsiteMediaSignedDevicePanel | null;
}

export interface ListWebsiteMediaQuery {
  page?: number;
  perPage?: number;
  limit?: number;
  search?: string;
  status?: WebsiteMediaStatus;
  displayType?: WebsiteMediaDisplayType;
  displayMode?: WebsiteMediaDisplayMode;
  sortBy?: WebsiteMediaListSortField;
  sort?: WebsiteMediaListSortField;
  sortOrder?: "asc" | "desc";
  order?: "asc" | "desc";
}

export interface CreateWebsiteMediaPayload {
  pageName: string;
  pageSlug: string;
  deviceSettings: WebsiteMediaDeviceSettings;
  desktop: WebsiteMediaDevicePanel;
  mobile?: WebsiteMediaDevicePanel | null;
  status?: WebsiteMediaStatus;
}

export interface UpdateWebsiteMediaPayload {
  pageName?: string;
  pageSlug?: string;
  deviceSettings?: WebsiteMediaDeviceSettings;
  desktop?: WebsiteMediaDevicePanel;
  mobile?: WebsiteMediaDevicePanel | null;
  status?: WebsiteMediaStatus;
}

export interface WebsiteMediaSlugCheckResult {
  available: boolean;
  pageSlug: string;
}

export interface WebsiteMediaUploadResult {
  storageKey: string;
  mimeType: string;
  fileSize: number;
  fileName: string;
  originalName: string;
}