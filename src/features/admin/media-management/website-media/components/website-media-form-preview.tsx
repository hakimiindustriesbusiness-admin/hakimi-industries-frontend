"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { WebsiteMediaPreviewModal } from "@/features/admin/media-management/website-media/components/website-media-preview-modal";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import { normalizeWebsiteMediaPreviewPanel } from "@/features/admin/media-management/website-media/utils/website-media.preview-panel";
import { createWebsiteMediaFormDefaults } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import { defaultDevicePanel } from "@/features/admin/media-management/website-media/utils/website-media.defaults";

interface WebsiteMediaFormPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function resolveDesktopPanel(panel: WebsiteMediaFormValues["desktop"] | undefined) {
  return normalizeWebsiteMediaPreviewPanel(panel ?? createWebsiteMediaFormDefaults().desktop);
}

function resolveMobilePanel(
  panel: WebsiteMediaFormValues["mobile"] | undefined,
  displayMode: WebsiteMediaFormValues["deviceSettings"]["displayMode"]
) {
  if (displayMode !== "separate") return null;
  const fallback = defaultDevicePanel("single_image");
  return normalizeWebsiteMediaPreviewPanel(panel ?? fallback);
}

/** Subscribes to react-hook-form inside `FormProvider` so preview reflects unsaved edits. */
export function WebsiteMediaFormPreviewModal({ open, onOpenChange }: WebsiteMediaFormPreviewModalProps) {
  const { control } = useFormContext<WebsiteMediaFormValues>();
  const displayMode = useWatch({ control, name: "deviceSettings.displayMode" });
  const desktopPanel = useWatch({ control, name: "desktop" });
  const mobilePanel = useWatch({ control, name: "mobile" });

  return (
    <WebsiteMediaPreviewModal
      open={open}
      onOpenChange={onOpenChange}
      displayMode={displayMode}
      desktopPanel={resolveDesktopPanel(desktopPanel)}
      mobilePanel={resolveMobilePanel(mobilePanel, displayMode)}
    />
  );
}