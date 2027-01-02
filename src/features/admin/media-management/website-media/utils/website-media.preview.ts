import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import type { WebsiteMediaDetail } from "@/features/admin/media-management/website-media/types/website-media.types";
import { detailToFormValues } from "@/features/admin/media-management/website-media/utils/website-media.mapper";
import { normalizeWebsiteMediaPreviewPanel } from "@/features/admin/media-management/website-media/utils/website-media.preview-panel";

export function detailToPreviewFormPanels(detail: WebsiteMediaDetail): {
  displayMode: WebsiteMediaFormValues["deviceSettings"]["displayMode"];
  desktop: WebsiteMediaFormValues["desktop"];
  mobile: WebsiteMediaFormValues["mobile"];
} {
  const values = detailToFormValues(detail);
  return {
    displayMode: values.deviceSettings.displayMode,
    desktop: normalizeWebsiteMediaPreviewPanel(values.desktop),
    mobile: values.mobile
      ? normalizeWebsiteMediaPreviewPanel(values.mobile)
      : values.mobile,
  };
}