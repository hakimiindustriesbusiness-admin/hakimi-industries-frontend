"use client";

import { useEffect, useState } from "react";
import { AdminModal } from "@/components/shared/admin-modal";
import { WebsiteMediaLivePreview } from "@/features/admin/media-management/website-media/components/website-media-live-preview";
import { WebsiteMediaDeviceTabSelector } from "@/features/admin/media-management/website-media/components/website-media-device-tab-selector";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import type { WebsiteMediaDisplayMode } from "@/lib/constants/website-media.constants";
import { cn } from "@/lib/utils/cn";

type DevicePanel = WebsiteMediaFormValues["desktop"];

interface WebsiteMediaPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  displayMode: WebsiteMediaDisplayMode;
  desktopPanel: DevicePanel;
  mobilePanel?: DevicePanel | null;
}

export function WebsiteMediaPreviewModal({
  open,
  onOpenChange,
  displayMode,
  desktopPanel,
  mobilePanel,
}: WebsiteMediaPreviewModalProps) {
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setPreviewDevice("desktop");
    setSlideIndex(0);
  }, [open]);

  const activePanel =
    displayMode === "separate" && previewDevice === "mobile" && mobilePanel
      ? mobilePanel
      : desktopPanel;

  const showCarouselPager =
    activePanel.displayType === "carousel" && activePanel.slides.length > 1;

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title="Layout preview"
      size="lg"
      panelClassName="admin-website-media-preview-modal__panel"
    >
      <div className="admin-website-media-preview-modal">
        <div className="admin-website-media-preview-modal__toolbar">
          <WebsiteMediaDeviceTabSelector
            fill
            value={previewDevice}
            onChange={(device) => {
              setPreviewDevice(device);
              setSlideIndex(0);
            }}
          />
        </div>

        <div
          className={cn(
            "admin-website-media-preview-modal__stage",
            previewDevice === "mobile"
              ? "admin-website-media-preview-modal__stage--mobile"
              : "admin-website-media-preview-modal__stage--desktop"
          )}
        >
          <WebsiteMediaLivePreview
            frame={previewDevice}
            panel={activePanel}
            previewSlideIndex={slideIndex}
          />
        </div>

        {showCarouselPager ? (
          <PreviewCarouselPager
            count={activePanel.slides.length}
            index={slideIndex}
            onChange={setSlideIndex}
          />
        ) : null}
      </div>
    </AdminModal>
  );
}

function PreviewCarouselPager({
  count,
  index,
  onChange,
}: {
  count: number;
  index: number;
  onChange: (index: number) => void;
}) {
  return (
    <div className="admin-website-media-preview__pager admin-website-media-preview-modal__pager">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className={cn(
            "admin-website-media-preview__pager-dot",
            i === index && "admin-website-media-preview__pager-dot--active"
          )}
          onClick={() => onChange(i)}
          aria-label={`Preview slide ${i + 1}`}
        />
      ))}
    </div>
  );
}