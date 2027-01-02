import type { AdminTableColumn } from "@/components/shared/admin-table";
import type { WebsiteMedia } from "@/features/admin/media-management/website-media/types/website-media.types";
import {
  WEBSITE_MEDIA_DISPLAY_MODE_LABELS,
  WEBSITE_MEDIA_DISPLAY_TYPE_LABELS,
} from "@/lib/constants/website-media.constants";

function formatMobileDisplayType(row: WebsiteMedia): string {
  if (row.deviceSettings.displayMode === "both") {
    return WEBSITE_MEDIA_DISPLAY_MODE_LABELS.both;
  }
  const mobileType = row.mobile?.displayType;
  return mobileType ? WEBSITE_MEDIA_DISPLAY_TYPE_LABELS[mobileType] : "—";
}

export function websiteMediaTableColumns(): AdminTableColumn<WebsiteMedia>[] {
  return [
    {
      id: "pageName",
      type: "text",
      header: "Page name",
      colClass: "admin-table-col-name",
      emphasis: true,
      getValue: (row) => row.pageName || "—",
    },
    {
      id: "pageSlug",
      type: "text",
      header: "Page slug",
      colClass: "admin-table-col-slug",
      getValue: (row) => row.pageSlug || "—",
    },
    {
      id: "desktopDisplayType",
      type: "text",
      header: "Desktop display",
      colClass: "admin-website-media-col-display",
      getValue: (row) => WEBSITE_MEDIA_DISPLAY_TYPE_LABELS[row.desktop.displayType],
    },
    {
      id: "mobileDisplayType",
      type: "text",
      header: "Mobile display",
      colClass: "admin-website-media-col-display",
      getValue: (row) => formatMobileDisplayType(row),
    },
    {
      id: "deviceMode",
      type: "text",
      header: "Device mode",
      colClass: "admin-website-media-col-mode",
      getValue: (row) =>
        row.deviceSettings.displayMode === "both"
          ? "Shared"
          : WEBSITE_MEDIA_DISPLAY_MODE_LABELS.separate,
    },
    {
      id: "status",
      type: "status",
      placement: "afterTimestamps",
      colClass: "admin-table-col-status",
      getActive: (row) => row.status === "active",
    },
  ];
}