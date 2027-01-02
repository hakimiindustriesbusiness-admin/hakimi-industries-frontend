"use client";

import { useMemo, useState } from "react";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WebsiteMediaDeviceTabSelector } from "@/features/admin/media-management/website-media/components/website-media-device-tab-selector";
import { WebsiteMediaLivePreview } from "@/features/admin/media-management/website-media/components/website-media-live-preview";
import type { WebsiteMediaDetail } from "@/features/admin/media-management/website-media/types/website-media.types";
import { detailToPreviewFormPanels } from "@/features/admin/media-management/website-media/utils/website-media.preview";
import {
  WEBSITE_MEDIA_DISPLAY_MODE_LABELS,
  WEBSITE_MEDIA_DISPLAY_TYPE_LABELS,
} from "@/lib/constants/website-media.constants";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";
import { HiOutlineEye } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

interface WebsiteMediaViewContentProps {
  detail: WebsiteMediaDetail;
  onOpenPreview: () => void;
}

function visibleSlideCount(panel: { slides: { isVisible?: boolean }[] }): number {
  return panel.slides.filter((slide) => slide.isVisible !== false).length;
}

export function WebsiteMediaViewContent({ detail, onOpenPreview }: WebsiteMediaViewContentProps) {
  const panels = useMemo(() => detailToPreviewFormPanels(detail), [detail]);
  const isSeparate = panels.displayMode === "separate";

  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [slideIndex, setSlideIndex] = useState(0);

  const activePanel =
    isSeparate && previewDevice === "mobile" && panels.mobile
      ? panels.mobile
      : panels.desktop;

  const showCarouselPager =
    activePanel.displayType === "carousel" && activePanel.slides.length > 1;

  const mobileDisplayLabel =
    panels.displayMode === "both"
      ? "Same as desktop"
      : panels.mobile
        ? WEBSITE_MEDIA_DISPLAY_TYPE_LABELS[panels.mobile.displayType]
        : "—";

  return (
    <div className="admin-website-media-view">
      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Page information" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view admin-website-media-view__info-grid">
          <AdminRecordField label="Page name" value={detail.pageName} />
          <AdminRecordField label="Page slug" value={detail.pageSlug} />
          <AdminRecordField
            label="Status"
            value={
              <Badge variant={detail.status === "active" ? "success" : "danger"}>
                {detail.status === "active" ? "Active" : "Inactive"}
              </Badge>
            }
          />
          <AdminRecordField
            label="Device layout"
            value={WEBSITE_MEDIA_DISPLAY_MODE_LABELS[detail.deviceSettings.displayMode]}
          />
          <AdminRecordField
            label="Desktop display"
            value={WEBSITE_MEDIA_DISPLAY_TYPE_LABELS[detail.desktop.displayType]}
          />
          <AdminRecordField label="Mobile display" value={mobileDisplayLabel} />
          <AdminRecordField label="Desktop slides" value={String(detail.desktop.slides.length)} />
          {isSeparate && detail.mobile ? (
            <AdminRecordField label="Mobile slides" value={String(detail.mobile.slides.length)} />
          ) : null}
          <AdminRecordField label="Last updated" value={formatAdminDateTime(detail.updatedAt)} />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel className="admin-website-media-view__media-panel">
        <AdminRecordViewSectionHeader title="Page media" />
        <div className="admin-website-media-view__media-toolbar">
          <WebsiteMediaDeviceTabSelector
            fill
            value={previewDevice}
            onChange={(device) => {
              setPreviewDevice(device);
              setSlideIndex(0);
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={onOpenPreview}>
            <HiOutlineEye className="h-4 w-4" aria-hidden />
            Full preview
          </Button>
        </div>

        <AdminRecordFieldGrid className="admin-record-field-grid--view admin-website-media-view__summary-grid">
          <AdminRecordField
            label="Display type"
            value={WEBSITE_MEDIA_DISPLAY_TYPE_LABELS[activePanel.displayType]}
          />
          <AdminRecordField
            label="Visible slides"
            value={`${visibleSlideCount(activePanel)} of ${activePanel.slides.length}`}
          />
        </AdminRecordFieldGrid>

        <div
          className={cn(
            "admin-website-media-view__preview-stage",
            previewDevice === "mobile" && "admin-website-media-view__preview-stage--mobile"
          )}
        >
          <WebsiteMediaLivePreview
            frame={previewDevice}
            panel={activePanel}
            previewSlideIndex={slideIndex}
          />
        </div>

        {showCarouselPager ? (
          <div className="admin-website-media-preview__pager admin-website-media-view__pager">
            {activePanel.slides.map((slide, index) => (
              <button
                key={slide._id ?? index}
                type="button"
                className={cn(
                  "admin-website-media-preview__pager-dot",
                  index === slideIndex && "admin-website-media-preview__pager-dot--active"
                )}
                onClick={() => setSlideIndex(index)}
                aria-label={`View slide ${index + 1}`}
              />
            ))}
          </div>
        ) : null}
      </AdminRecordPanel>
    </div>
  );
}